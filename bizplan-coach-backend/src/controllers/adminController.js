const { User, Message, BusinessPlan } = require('../models');
const { Op } = require('sequelize');

// Admin middleware to check if user is admin
const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      console.log(`Access denied for user ${req.user?.id}: role is ${req.user?.role}, admin required`);
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
        code: 'ADMIN_ACCESS_DENIED'
      });
    }
    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get all users with filtering and pagination
const getAllUsers = async (req, res) => {
  try {
    const {
      subscriptionStatus,
      search,
      page = 1,
      limit = 20
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Filter by subscription status
    if (subscriptionStatus && subscriptionStatus !== 'all' && ['free', 'pro'].includes(subscriptionStatus)) {
      whereClause.subscriptionStatus = subscriptionStatus;
    }

    // Search by name or phone number
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { phoneNumber: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Get users with message count
    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: [
        'id',
        'phoneNumber',
        'name',
        'subscriptionStatus',
        'language',
        'role',
        'createdAt',
        'lastLoginAt'
      ],
      include: [
        {
          model: BusinessPlan,
          as: 'businessPlan',
          attributes: ['status'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Get message counts for each user
    const usersWithMessageCounts = await Promise.all(
      users.map(async (user) => {
        const messageCount = await Message.count({
          where: { userId: user.id }
        });

        return {
          id: user.id,
          phoneNumber: user.phoneNumber,
          name: user.name,
          subscriptionStatus: user.subscriptionStatus,
          language: user.language,
          role: user.role,
          createdAt: user.createdAt,
          lastActiveAt: user.lastLoginAt,
          totalMessages: messageCount,
          businessPlanStatus: user.businessPlan?.status || null
        };
      })
    );

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        users: usersWithMessageCounts,
        total: count,
        page: parseInt(page),
        totalPages,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

// Get user by ID with detailed information
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId, {
      attributes: [
        'id',
        'phoneNumber',
        'name',
        'subscriptionStatus',
        'language',
        'role',
        'createdAt',
        'lastLoginAt'
      ],
      include: [
        {
          model: BusinessPlan,
          as: 'businessPlan',
          attributes: ['status', 'ideaCompleted', 'marketCompleted', 'financeCompleted', 'marketingCompleted', 'hrCompleted', 'legalCompleted'],
          required: false
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const messageCount = await Message.count({
      where: { userId: user.id }
    });

    const userData = {
      id: user.id,
      phoneNumber: user.phoneNumber,
      name: user.name,
      subscriptionStatus: user.subscriptionStatus,
      language: user.language,
      role: user.role,
      createdAt: user.createdAt,
      lastActiveAt: user.lastLoginAt,
      totalMessages: messageCount,
      businessPlanStatus: user.businessPlan?.status || null
    };

    res.json({
      success: true,
      data: { user: userData }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
};

// Get user chat history
const getUserChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      startDate,
      endDate,
      page = 1,
      limit = 50
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { userId };

    // Filter by date range
    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) whereClause.createdAt[Op.gte] = new Date(startDate);
      if (endDate) whereClause.createdAt[Op.lte] = new Date(endDate);
    }

    // Get user info
    const user = await User.findByPk(userId, {
      attributes: ['id', 'phoneNumber']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get messages
    const { count, rows: messages } = await Message.findAndCountAll({
      where: whereClause,
      attributes: ['id', 'userId', 'content', 'role', 'createdAt'],
      order: [['createdAt', 'ASC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Transform messages to match frontend expectations
    const transformedMessages = messages.map(message => ({
      id: message.id,
      userId: message.userId,
      content: message.content,
      type: message.role === 'user' ? 'user' : 'ai',
      timestamp: message.createdAt,
      metadata: {
        source: 'whatsapp',
        context: 'business_consultation'
      }
    }));

    // Get date range for the query
    const dateRange = {
      start: startDate || new Date(0).toISOString(),
      end: endDate || new Date().toISOString()
    };

    res.json({
      success: true,
      data: {
        userId: user.id,
        userPhone: user.phoneNumber,
        messages: transformedMessages,
        totalMessages: count,
        dateRange
      }
    });
  } catch (error) {
    console.error('Get user chat history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat history'
    });
  }
};

// Get admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    // Get total users
    const totalUsers = await User.count();

    // Get active users (logged in within last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const activeUsers = await User.count({
      where: {
        lastLoginAt: {
          [Op.gte]: thirtyDaysAgo
        }
      }
    });

    // Get subscription counts
    const proUsers = await User.count({
      where: { subscriptionStatus: 'pro' }
    });

    const freeUsers = await User.count({
      where: { subscriptionStatus: 'free' }
    });

    // Get total messages
    const totalMessages = await Message.count();

    // Calculate average messages per user
    const averageMessagesPerUser = totalUsers > 0 ? (totalMessages / totalUsers).toFixed(1) : 0;

    // Get business plan statistics
    const usersWithBusinessPlans = await BusinessPlan.count();
    const completedBusinessPlans = await BusinessPlan.count({
      where: { status: 'completed' }
    });

    const stats = {
      totalUsers,
      activeUsers,
      proUsers,
      freeUsers,
      totalMessages,
      averageMessagesPerUser: parseFloat(averageMessagesPerUser),
      usersWithBusinessPlans,
      completedBusinessPlans
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin statistics'
    });
  }
};

// Update user subscription status
const updateUserSubscription = async (req, res) => {
  try {
    const { userId } = req.params;
    const { subscriptionStatus } = req.body;

    if (!['free', 'pro'].includes(subscriptionStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid subscription status'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update({ subscriptionStatus });

    res.json({
      success: true,
      message: `User subscription updated to ${subscriptionStatus}`,
      data: { user: { id: user.id, subscriptionStatus } }
    });
  } catch (error) {
    console.error('Update user subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user subscription'
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting admin users
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Delete associated data (messages, business plans, etc.)
    await Message.destroy({ where: { userId } });
    await BusinessPlan.destroy({ where: { userId } });

    // Delete the user
    await user.destroy();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

// Get user business plan
const getUserBusinessPlan = async (req, res) => {
  try {
    const { userId } = req.params;

    const businessPlan = await BusinessPlan.findOne({
      where: { userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'phoneNumber', 'name']
        }
      ]
    });

    if (!businessPlan) {
      return res.status(404).json({
        success: false,
        message: 'Business plan not found'
      });
    }

    res.json({
      success: true,
      data: { businessPlan }
    });
  } catch (error) {
    console.error('Get user business plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch business plan'
    });
  }
};

// Export user data
const exportUserData = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Message,
          as: 'messages',
          attributes: ['content', 'role', 'createdAt']
        },
        {
          model: BusinessPlan,
          as: 'businessPlan',
          attributes: ['status', 'ideaData', 'marketData', 'financeData', 'marketingData', 'hrData', 'legalData', 'createdAt', 'updatedAt']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create export data
    const exportData = {
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        name: user.name,
        subscriptionStatus: user.subscriptionStatus,
        language: user.language,
        role: user.role,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      },
      messages: user.messages?.map(msg => ({
        content: msg.content,
        type: msg.role,
        timestamp: msg.createdAt
      })) || [],
      businessPlan: user.businessPlan ? {
        status: user.businessPlan.status,
        data: {
          idea: user.businessPlan.ideaData,
          market: user.businessPlan.marketData,
          finance: user.businessPlan.financeData,
          marketing: user.businessPlan.marketingData,
          hr: user.businessPlan.hrData,
          legal: user.businessPlan.legalData
        },
        createdAt: user.businessPlan.createdAt,
        updatedAt: user.businessPlan.updatedAt
      } : null
    };

    res.json({
      success: true,
      message: 'User data exported successfully',
      data: {
        downloadUrl: null, // Would be a file URL in production
        exportData
      }
    });
  } catch (error) {
    console.error('Export user data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export user data'
    });
  }
};

module.exports = {
  requireAdmin,
  getAllUsers,
  getUserById,
  getUserChatHistory,
  getAdminStats,
  updateUserSubscription,
  deleteUser,
  getUserBusinessPlan,
  exportUserData
}; 