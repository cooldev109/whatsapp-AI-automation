const { User, Message, BusinessPlan } = require('../models');
const { Op } = require('sequelize');

// Get complete dashboard data for user
const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get user with business plan
    const user = await User.findByPk(userId, {
      include: [{
        model: BusinessPlan,
        as: 'businessPlan'
      }],
      attributes: { exclude: ['verificationCode', 'verificationCodeExpiry', 'refreshToken'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get recent messages (last 5)
    const recentMessages = await Message.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 5,
      attributes: ['id', 'content', 'role', 'createdAt']
    });

    // Calculate statistics
    const statsPromises = [
      Message.count({ where: { userId } }),
      Message.count({ 
        where: { 
          userId,
          createdAt: {
            [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      }),
      // Days since user creation
      Math.floor((new Date() - new Date(user.createdAt)) / (24 * 60 * 60 * 1000))
    ];

    const [totalMessages, weeklyMessages, daysActive] = await Promise.all(statsPromises);

    // Business plan progress
    let businessPlanData = {
      overallProgress: 0,
      steps: [
        { id: 'idea', name: 'Business Idea', completed: false, icon: 'Target' },
        { id: 'market', name: 'Market Research', completed: false, icon: 'TrendingUp' },
        { id: 'finance', name: 'Financial Planning', completed: false, icon: 'DollarSign' },
        { id: 'marketing', name: 'Marketing Strategy', completed: false, icon: 'Users' },
        { id: 'hr', name: 'Human Resources', completed: false, icon: 'Users' },
        { id: 'legal', name: 'Legal Structure', completed: false, icon: 'Scale' }
      ]
    };

    if (user.businessPlan) {
      const completed = [
        user.businessPlan.ideaCompleted,
        user.businessPlan.marketCompleted,
        user.businessPlan.financeCompleted,
        user.businessPlan.marketingCompleted,
        user.businessPlan.hrCompleted,
        user.businessPlan.legalCompleted
      ];

      businessPlanData.overallProgress = Math.round((completed.filter(Boolean).length / completed.length) * 100);
      businessPlanData.steps = businessPlanData.steps.map((step, index) => ({
        ...step,
        completed: completed[index]
      }));
    }

    // Format messages for frontend
    const formattedMessages = recentMessages.map(msg => ({
      id: msg.id,
      timestamp: msg.createdAt.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      preview: msg.content.length > 100 ? msg.content.substring(0, 100) + '...' : msg.content,
      type: msg.role
    }));

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name || user.phoneNumber.replace(/\D/g, '').slice(-4),
          phoneNumber: user.phoneNumber,
          subscriptionStatus: user.subscriptionStatus,
          language: user.language,
          role: user.role
        },
        businessPlan: businessPlanData,
        recentMessages: formattedMessages,
        stats: {
          totalMessages,
          weeklyMessages,
          daysActive,
          planCompletion: businessPlanData.overallProgress
        }
      }
    });

  } catch (error) {
    console.error('Get user dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get user business plan details
const getBusinessPlan = async (req, res) => {
  try {
    const userId = req.user.userId;

    let businessPlan = await BusinessPlan.findOne({ where: { userId } });

    // Create business plan if it doesn't exist
    if (!businessPlan) {
      businessPlan = await BusinessPlan.create({ userId });
    }

    const steps = [
      { id: 'idea', name: 'Business Idea', completed: businessPlan.ideaCompleted, data: businessPlan.ideaData },
      { id: 'market', name: 'Market Research', completed: businessPlan.marketCompleted, data: businessPlan.marketData },
      { id: 'finance', name: 'Financial Planning', completed: businessPlan.financeCompleted, data: businessPlan.financeData },
      { id: 'marketing', name: 'Marketing Strategy', completed: businessPlan.marketingCompleted, data: businessPlan.marketingData },
      { id: 'hr', name: 'Human Resources', completed: businessPlan.hrCompleted, data: businessPlan.hrData },
      { id: 'legal', name: 'Legal Structure', completed: businessPlan.legalCompleted, data: businessPlan.legalData }
    ];

    const completedSteps = steps.filter(step => step.completed).length;
    const overallProgress = Math.round((completedSteps / steps.length) * 100);

    res.json({
      success: true,
      data: {
        id: businessPlan.id,
        overallProgress,
        steps,
        updatedAt: businessPlan.updatedAt
      }
    });

  } catch (error) {
    console.error('Get business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update business plan step
const updateBusinessPlan = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { stepId, completed, data } = req.body;

    const validSteps = ['idea', 'market', 'finance', 'marketing', 'hr', 'legal'];
    if (!validSteps.includes(stepId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid step ID'
      });
    }

    let businessPlan = await BusinessPlan.findOne({ where: { userId } });
    if (!businessPlan) {
      businessPlan = await BusinessPlan.create({ userId });
    }

    // Update the specific step
    const updateData = {};
    updateData[`${stepId}Completed`] = completed;
    if (data) {
      updateData[`${stepId}Data`] = data;
    }

    await businessPlan.update(updateData);

    res.json({
      success: true,
      message: 'Business plan step updated successfully',
      data: {
        stepId,
        completed,
        updatedAt: businessPlan.updatedAt
      }
    });

  } catch (error) {
    console.error('Update business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get user messages with pagination
const getUserMessages = async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const { count, rows: messages } = await Message.findAndCountAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      attributes: ['id', 'content', 'role', 'createdAt']
    });

    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      content: msg.content,
      type: msg.role,
      timestamp: msg.createdAt.toISOString(),
      formattedTime: msg.createdAt.toLocaleString('pt-BR')
    }));

    res.json({
      success: true,
      data: {
        messages: formattedMessages,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Calculate various statistics
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalMessages,
      weeklyMessages,
      monthlyMessages,
      businessPlan
    ] = await Promise.all([
      Message.count({ where: { userId } }),
      Message.count({ where: { userId, createdAt: { [Op.gte]: weekAgo } } }),
      Message.count({ where: { userId, createdAt: { [Op.gte]: monthAgo } } }),
      BusinessPlan.findOne({ where: { userId } })
    ]);

    let planCompletion = 0;
    if (businessPlan) {
      const steps = [
        businessPlan.ideaCompleted,
        businessPlan.marketCompleted,
        businessPlan.financeCompleted,
        businessPlan.marketingCompleted,
        businessPlan.hrCompleted,
        businessPlan.legalCompleted
      ];
      planCompletion = Math.round((steps.filter(Boolean).length / steps.length) * 100);
    }

    const daysActive = Math.floor((now - new Date(user.createdAt)) / (24 * 60 * 60 * 1000));

    res.json({
      success: true,
      data: {
        totalMessages,
        weeklyMessages,
        monthlyMessages,
        planCompletion,
        daysActive,
        subscriptionStatus: user.subscriptionStatus,
        memberSince: user.createdAt,
        lastActive: user.lastLoginAt || user.updatedAt
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getUserDashboard,
  getBusinessPlan,
  updateBusinessPlan,
  getUserMessages,
  getUserStats
}; 