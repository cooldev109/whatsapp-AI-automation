const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
// const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { sequelize } = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const { runMigrations, createSequelizeMetaTable } = require('./utils/migrate');

const app = express();

const PORT = process.env.PORT || 3000; 

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors());

// Stripe webhook route - MUST be registered BEFORE body parser middleware
// This ensures the raw body is available for signature verification
app.use('/api/stripe-webhook', require('./routes/stripe'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Health check endpoint - placed BEFORE other routes
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await sequelize.authenticate();
    
    res.status(200).json({
      success: true,
      message: 'BackendAPI is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: 'connected'
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Service unavailable - database connection failed',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: 'disconnected'
    });
  }
});

// Import remaining routes
const routes = require('./routes');
app.use('/api', routes);

// Rate limiting - applied only to API routes
// const limiter = rateLimit({
//   windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
//   max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
//   message: {
//     success: false,
//     message: 'Too many requests from this IP, please try again later.'
//   }
// });
// app.use('/api/', limiter);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use(errorHandler);

// Database connection and server start
async function startServer() {
  try {
    console.log('Starting server...');
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Port: ${PORT}`);
    
    // Test database connection
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Only run migrations automatically in production
    if (process.env.NODE_ENV === 'production') {
      try {
        await createSequelizeMetaTable();
        await runMigrations();
        console.log('Database migrations completed successfully.');
      } catch (migrationError) {
        console.error('Migration failed, but continuing with server start:', migrationError);
      }
    }
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check available at: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    
    // In Railway, we should still start the server even if DB fails
    // The health check will handle the database status
    console.log('Starting server without database connection...');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} (database connection failed)`);
      console.log(`Health check available at: http://localhost:${PORT}/health`);
    });
  }
}

startServer();

module.exports = app; 