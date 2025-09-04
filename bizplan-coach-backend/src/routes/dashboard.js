const express = require('express');
const { 
  getUserDashboard,
  getBusinessPlan,
  updateBusinessPlan,
  getUserMessages,
  getUserStats
} = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All dashboard routes require authentication
router.use(authenticateToken);

// Get complete dashboard data
router.get('/', getUserDashboard);

// Get user business plan progress
router.get('/business-plan', getBusinessPlan);

// Update business plan step
router.put('/business-plan', updateBusinessPlan);

// Get user's recent messages
router.get('/messages', getUserMessages);

// Get user statistics
router.get('/stats', getUserStats);

module.exports = router; 