const express = require('express');
const router = express.Router();

// Import route modules
const webhookRoutes = require('./webhook');
const stripeRoutes = require('./stripe');
const userRoutes = require('./users');
const messageRoutes = require('./messages');
const authRoutes = require('./auth');
const dashboardRoutes = require('./dashboard');
const subscriptionRoutes = require('./subscriptions');
const analyticsRoutes = require('./analytics');
const businessPlanRoutes = require('./businessPlan');
const adminRoutes = require('./admin');

// Mount routes
router.use('/webhook', webhookRoutes);
// Stripe webhook is registered directly in server.js to avoid body parser conflicts
// router.use('/stripe-webhook', stripeRoutes);
router.use('/users', userRoutes);
router.use('/messages', messageRoutes);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/business-plan', businessPlanRoutes);
router.use('/admin', adminRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AI WhatsApp Business Consultant API',
    version: '1.0.0',
    endpoints: {
      webhook: '/api/webhook',
      stripeWebhook: '/api/stripe-webhook',
      users: '/api/users',
      messages: '/api/messages',
      auth: '/api/auth',
      dashboard: '/api/dashboard',
      subscriptions: '/api/subscriptions',
      analytics: '/api/analytics',
      businessPlan: '/api/business-plan',
      admin: '/api/admin'
    }
  });
});

module.exports = router; 