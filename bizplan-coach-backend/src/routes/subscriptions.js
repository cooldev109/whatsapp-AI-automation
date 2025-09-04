const express = require('express');
const { 
  createSubscription,
  getSubscriptionStatus,
  cancelSubscription,
  upgradeSubscription,
  getSubscriptionPlans
} = require('../controllers/subscriptionController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get available subscription plans (public)
router.get('/plans', getSubscriptionPlans);

// Create new subscription (checkout)
router.post('/checkout', optionalAuth, createSubscription);

// Get user subscription status
router.get('/status', getSubscriptionStatus);

// Upgrade subscription
router.post('/upgrade', authenticateToken, upgradeSubscription);

// Cancel subscription
router.post('/cancel', authenticateToken, cancelSubscription);

module.exports = router; 