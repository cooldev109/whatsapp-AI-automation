const express = require('express');
const router = express.Router();
const businessPlanController = require('../controllers/businessPlanController');
const { authenticateToken } = require('../middleware/auth');

// Create a new business plan
router.post('/', authenticateToken, businessPlanController.createBusinessPlan);

// Get user's business plan
router.get('/', authenticateToken, businessPlanController.getBusinessPlan);

// Get business plan progress
router.get('/progress', authenticateToken, businessPlanController.getBusinessPlanProgress);

// Update business plan step - Idea
router.put('/idea', authenticateToken, businessPlanController.updateIdeaStep);

// Update business plan step - Market Research
router.put('/market', authenticateToken, businessPlanController.updateMarketStep);

// Update business plan step - Financial Planning
router.put('/finance', authenticateToken, businessPlanController.updateFinanceStep);

// Update business plan step - Marketing Strategy
router.put('/marketing', authenticateToken, businessPlanController.updateMarketingStep);

// Update business plan step - Human Resources
router.put('/hr', authenticateToken, businessPlanController.updateHRStep);

// Update business plan step - Legal Structure
router.put('/legal', authenticateToken, businessPlanController.updateLegalStep);

// Generate complete business plan document
router.post('/generate', authenticateToken, businessPlanController.generateCompletePlan);

// Delete business plan
router.delete('/', authenticateToken, businessPlanController.deleteBusinessPlan);

module.exports = router; 