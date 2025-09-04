const express = require('express');
const { 
  getAllMessages, 
  getMessagesByUser, 
  getMessageById, 
  deleteMessage,
  getMessageStats
} = require('../controllers/messageController');

const router = express.Router();

// Get all messages (for admin dashboard)
router.get('/', getAllMessages);

// Get message statistics
router.get('/stats', getMessageStats);

// Get messages by user ID
router.get('/user/:userId', getMessagesByUser);

// Get message by ID
router.get('/:id', getMessageById);

// Delete message
router.delete('/:id', deleteMessage);

module.exports = router; 