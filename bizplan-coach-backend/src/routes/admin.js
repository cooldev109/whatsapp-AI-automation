const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/auth');

// Apply admin middleware to all routes
router.use(authenticateToken);
router.use(adminController.requireAdmin);

// Get all users with filtering and pagination
router.get('/users', adminController.getAllUsers);

// Get user by ID with detailed information
router.get('/users/:userId', adminController.getUserById);

// Get user chat history
router.get('/users/:userId/chat-history', adminController.getUserChatHistory);

// Get admin dashboard statistics
router.get('/stats', adminController.getAdminStats);

// Update user subscription status
router.put('/users/:userId/subscription', adminController.updateUserSubscription);

// Delete user
router.delete('/users/:userId', adminController.deleteUser);

// Get user business plan
router.get('/users/:userId/business-plan', adminController.getUserBusinessPlan);

// Export user data
router.post('/users/:userId/export', adminController.exportUserData);

module.exports = router; 