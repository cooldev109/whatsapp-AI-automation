const { BusinessPlan, User } = require('../models');
const businessPlanService = require('../services/businessPlanService');

// Create a new business plan
const createBusinessPlan = async (req, res) => {
  try {
    const { userId } = req.user;
    
    // Check if user already has a business plan
    const existingPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: 'User already has a business plan'
      });
    }

    const businessPlan = await BusinessPlan.create({
      userId,
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      data: {
        businessPlan
      }
    });
  } catch (error) {
    console.error('Create business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create business plan'
    });
  }
};

// Get business plan by user ID
const getBusinessPlan = async (req, res) => {
  try {
    const { userId } = req.user;
    
    const businessPlan = await BusinessPlan.findOne({
      where: { userId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'name', 'email']
      }]
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    res.json({
      success: true,
      data: {
        businessPlan
      }
    });
  } catch (error) {
    console.error('Get business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get business plan'
    });
  }
};

// Update business plan step - Idea
const updateIdeaStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { ideaData } = req.body;

    if (!ideaData) {
      return res.status(400).json({
        success: false,
        message: 'Idea data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate enhanced idea data using AI service
    const enhancedIdeaData = await businessPlanService.enhanceIdeaData(ideaData);

    await businessPlan.update({
      ideaData: enhancedIdeaData,
      ideaCompleted: true,
      status: 'in_progress'
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update idea step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update idea step'
    });
  }
};

// Update business plan step - Market Research
const updateMarketStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { marketData } = req.body;

    if (!marketData) {
      return res.status(400).json({
        success: false,
        message: 'Market data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate market analysis using AI service
    const enhancedMarketData = await businessPlanService.analyzeMarket(marketData);

    await businessPlan.update({
      marketData: enhancedMarketData,
      marketCompleted: true
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update market step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update market step'
    });
  }
};

// Update business plan step - Financial Planning
const updateFinanceStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { financeData } = req.body;

    if (!financeData) {
      return res.status(400).json({
        success: false,
        message: 'Finance data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate financial projections using AI service
    const enhancedFinanceData = await businessPlanService.generateFinancialProjections(financeData);

    await businessPlan.update({
      financeData: enhancedFinanceData,
      financeCompleted: true
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update finance step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update finance step'
    });
  }
};

// Update business plan step - Marketing Strategy
const updateMarketingStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { marketingData } = req.body;

    if (!marketingData) {
      return res.status(400).json({
        success: false,
        message: 'Marketing data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate marketing strategy using AI service
    const enhancedMarketingData = await businessPlanService.generateMarketingStrategy(marketingData);

    await businessPlan.update({
      marketingData: enhancedMarketingData,
      marketingCompleted: true
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update marketing step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update marketing step'
    });
  }
};

// Update business plan step - Human Resources
const updateHRStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { hrData } = req.body;

    if (!hrData) {
      return res.status(400).json({
        success: false,
        message: 'HR data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate HR plan using AI service
    const enhancedHRData = await businessPlanService.generateHRPlan(hrData);

    await businessPlan.update({
      hrData: enhancedHRData,
      hrCompleted: true
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update HR step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update HR step'
    });
  }
};

// Update business plan step - Legal Structure
const updateLegalStep = async (req, res) => {
  try {
    const { userId } = req.user;
    const { legalData } = req.body;

    if (!legalData) {
      return res.status(400).json({
        success: false,
        message: 'Legal data is required'
      });
    }

    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    // Generate legal recommendations using AI service
    const enhancedLegalData = await businessPlanService.generateLegalRecommendations(legalData);

    await businessPlan.update({
      legalData: enhancedLegalData,
      legalCompleted: true,
      status: 'completed'
    });

    res.json({
      success: true,
      data: {
        businessPlan: await businessPlan.reload()
      }
    });
  } catch (error) {
    console.error('Update legal step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update legal step'
    });
  }
};

// Generate complete business plan document
const generateCompletePlan = async (req, res) => {
  try {
    const { userId } = req.user;
    
    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    if (businessPlan.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Business plan must be completed before generating document'
      });
    }

    // Generate complete business plan document using AI service
    const completePlan = await businessPlanService.generateCompleteBusinessPlan(businessPlan);

    res.json({
      success: true,
      data: {
        completePlan
      }
    });
  } catch (error) {
    console.error('Generate complete plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate complete business plan'
    });
  }
};

// Get business plan progress
const getBusinessPlanProgress = async (req, res) => {
  try {
    const { userId } = req.user;
    
    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.json({
        success: true,
        data: {
          progress: 0,
          steps: {
            idea: false,
            market: false,
            finance: false,
            marketing: false,
            hr: false,
            legal: false
          }
        }
      });
    }

    const steps = {
      idea: businessPlan.ideaCompleted,
      market: businessPlan.marketCompleted,
      finance: businessPlan.financeCompleted,
      marketing: businessPlan.marketingCompleted,
      hr: businessPlan.hrCompleted,
      legal: businessPlan.legalCompleted
    };

    const completedSteps = Object.values(steps).filter(Boolean).length;
    const progress = Math.round((completedSteps / 6) * 100);

    res.json({
      success: true,
      data: {
        progress,
        steps,
        status: businessPlan.status
      }
    });
  } catch (error) {
    console.error('Get business plan progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get business plan progress'
    });
  }
};

// Delete business plan
const deleteBusinessPlan = async (req, res) => {
  try {
    const { userId } = req.user;
    
    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    await businessPlan.destroy();

    res.json({
      success: true,
      message: 'Business plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete business plan'
    });
  }
};

module.exports = {
  createBusinessPlan,
  getBusinessPlan,
  updateIdeaStep,
  updateMarketStep,
  updateFinanceStep,
  updateMarketingStep,
  updateHRStep,
  updateLegalStep,
  generateCompletePlan,
  getBusinessPlanProgress,
  deleteBusinessPlan
}; 