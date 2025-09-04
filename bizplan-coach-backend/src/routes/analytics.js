const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all analytics routes
router.use(authenticateToken);

// AI Performance Analytics
router.get('/ai-performance', analyticsController.getAIPerformance);

// User Journey Analytics
router.get('/user-journey', analyticsController.getUserJourney);

// Conversion Analytics
router.get('/conversion', analyticsController.getConversionAnalytics);

// Real-time Metrics
router.get('/real-time', analyticsController.getRealTimeMetrics);

// Comprehensive Dashboard Analytics
router.get('/dashboard', analyticsController.getDashboardAnalytics);

module.exports = router; 