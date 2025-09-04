const express = require('express');
const { 
  sendVerificationCode, 
  verifyCode, 
  logout,
  refreshToken,
  getCurrentUser
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Send verification code to phone number
router.post('/send-code', sendVerificationCode);

// Verify phone number with code
router.post('/verify-code', verifyCode);

// Get current authenticated user
router.get('/me', authenticateToken, getCurrentUser);

// Refresh authentication token
router.post('/refresh', refreshToken);

// Logout user
router.post('/logout', authenticateToken, logout);

module.exports = router; 