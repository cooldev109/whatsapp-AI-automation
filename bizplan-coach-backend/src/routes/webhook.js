const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const { authenticateToken } = require('../middleware/auth');

// WhatsApp webhook endpoint
router.post('/', webhookController.handleIncomingMessage);

// Real-time business plan update endpoint
router.post('/business-plan/update', authenticateToken, webhookController.handleBusinessPlanUpdate);

// Real-time progress sync endpoint
router.get('/business-plan/progress/:userId', authenticateToken, webhookController.syncBusinessPlanProgress);

// Auto-save endpoint
router.post('/business-plan/auto-save', authenticateToken, webhookController.handleAutoSave);

// Get latest updates endpoint
router.get('/business-plan/updates/:userId', authenticateToken, webhookController.getLatestUpdates);

// Batch updates endpoint
router.post('/business-plan/batch-updates', authenticateToken, webhookController.handleBatchUpdates);

module.exports = router; 