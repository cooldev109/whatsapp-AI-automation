const express = require('express');
const { 
  getAllUsers, 
  getUserById, 
  updateUserStatus, 
  getUserStats 
} = require('../controllers/userController');

const router = express.Router();

// Get all users (for admin dashboard)
router.get('/', getAllUsers);

// Get user statistics
router.get('/stats', getUserStats);

// Get user by ID
router.get('/:id', getUserById);

// Update user status
router.put('/:id/status', updateUserStatus);

module.exports = router; 