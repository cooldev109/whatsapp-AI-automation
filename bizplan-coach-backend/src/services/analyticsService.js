const { Message, User, BusinessPlan } = require('../models');
const { Op } = require('sequelize');

/**
 * Track AI response performance metrics
 * @param {string} userId - User ID
 * @param {string} messageId - Message ID
 * @param {Object} metrics - Performance metrics
 */
const trackResponseMetrics = async (userId, messageId, metrics) => {
  try {
    // Store metrics in message metadata (you can extend the Message model to include metadata)
    console.log(`Response metrics tracked for user ${userId}:`, metrics);
    
    // Here you could store metrics in a separate analytics table
    // For now, we'll log them for monitoring
    return true;
  } catch (error) {
    console.error('Error tracking response metrics:', error);
    return false;
  }
};

/**
 * Get AI performance analytics
 * @param {Object} filters - Date range and other filters
 * @returns {Promise<Object>} - Analytics data
 */
const getAIPerformanceAnalytics = async (filters = {}) => {
  try {
    const { startDate, endDate } = filters;
    const whereClause = {};
    
    if (startDate && endDate) {
      whereClause.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Get message statistics
    const totalMessages = await Message.count({ where: whereClause });
    const userMessages = await Message.count({ 
      where: { ...whereClause, role: 'user' } 
    });
    const assistantMessages = await Message.count({ 
      where: { ...whereClause, role: 'assistant' } 
    });

    // Get user engagement metrics
    const uniqueUsers = await Message.count({
      where: whereClause,
      distinct: true,
      col: 'userId'
    });

    // Calculate average messages per user
    const avgMessagesPerUser = uniqueUsers > 0 ? (totalMessages / uniqueUsers).toFixed(2) : 0;

    // Get conversation completion rates (users with more than 10 messages)
    const activeUsers = await Message.findAll({
      where: whereClause,
      attributes: ['userId'],
      group: ['userId'],
      having: require('sequelize').literal('COUNT(*) > 10')
    });

    const completionRate = uniqueUsers > 0 ? 
      ((activeUsers.length / uniqueUsers) * 100).toFixed(2) : 0;

    return {
      totalMessages,
      userMessages,
      assistantMessages,
      uniqueUsers,
      avgMessagesPerUser,
      completionRate,
      responseRatio: userMessages > 0 ? (assistantMessages / userMessages).toFixed(2) : 0
    };
  } catch (error) {
    console.error('Error getting AI performance analytics:', error);
    throw new Error('Failed to get analytics');
  }
};

/**
 * Get user journey analytics
 * @returns {Promise<Object>} - User journey data
 */
const getUserJourneyAnalytics = async () => {
  try {
    // Get business plan completion rates
    const totalUsers = await User.count();
    const usersWithPlans = await BusinessPlan.count();
    
    const planCompletionRate = totalUsers > 0 ? 
      ((usersWithPlans / totalUsers) * 100).toFixed(2) : 0;

    // Get step completion rates
    const stepAnalytics = await BusinessPlan.findAll({
      attributes: [
        'ideaCompleted',
        'marketCompleted', 
        'financeCompleted',
        'marketingCompleted',
        'hrCompleted',
        'legalCompleted'
      ]
    });

    const stepCompletion = {
      idea: 0,
      market: 0,
      finance: 0,
      marketing: 0,
      hr: 0,
      legal: 0
    };

    stepAnalytics.forEach(plan => {
      if (plan.ideaCompleted) stepCompletion.idea++;
      if (plan.marketCompleted) stepCompletion.market++;
      if (plan.financeCompleted) stepCompletion.finance++;
      if (plan.marketingCompleted) stepCompletion.marketing++;
      if (plan.hrCompleted) stepCompletion.hr++;
      if (plan.legalCompleted) stepCompletion.legal++;
    });

    const totalPlans = stepAnalytics.length;
    Object.keys(stepCompletion).forEach(step => {
      stepCompletion[step] = totalPlans > 0 ? 
        ((stepCompletion[step] / totalPlans) * 100).toFixed(2) : 0;
    });

    return {
      totalUsers,
      usersWithPlans,
      planCompletionRate,
      stepCompletion
    };
  } catch (error) {
    console.error('Error getting user journey analytics:', error);
    throw new Error('Failed to get user journey analytics');
  }
};

/**
 * Get conversion analytics
 * @returns {Promise<Object>} - Conversion data
 */
const getConversionAnalytics = async () => {
  try {
    const totalUsers = await User.count();
    const freeUsers = await User.count({ where: { subscriptionStatus: 'free' } });
    const proUsers = await User.count({ where: { subscriptionStatus: 'pro' } });

    const conversionRate = totalUsers > 0 ? 
      ((proUsers / totalUsers) * 100).toFixed(2) : 0;

    // Get recent conversions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentConversions = await User.count({
      where: {
        subscriptionStatus: 'pro',
        updatedAt: {
          [Op.gte]: thirtyDaysAgo
        }
      }
    });

    return {
      totalUsers,
      freeUsers,
      proUsers,
      conversionRate,
      recentConversions
    };
  } catch (error) {
    console.error('Error getting conversion analytics:', error);
    throw new Error('Failed to get conversion analytics');
  }
};

/**
 * Get real-time activity metrics
 * @returns {Promise<Object>} - Real-time data
 */
const getRealTimeMetrics = async () => {
  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Messages in last hour
    const messagesLastHour = await Message.count({
      where: {
        createdAt: {
          [Op.gte]: oneHourAgo
        }
      }
    });

    // Messages in last 24 hours
    const messagesLastDay = await Message.count({
      where: {
        createdAt: {
          [Op.gte]: oneDayAgo
        }
      }
    });

    // Active users in last hour
    const activeUsersLastHour = await Message.count({
      where: {
        createdAt: {
          [Op.gte]: oneHourAgo
        }
      },
      distinct: true,
      col: 'userId'
    });

    // New users in last 24 hours
    const newUsersLastDay = await User.count({
      where: {
        createdAt: {
          [Op.gte]: oneDayAgo
        }
      }
    });

    return {
      messagesLastHour,
      messagesLastDay,
      activeUsersLastHour,
      newUsersLastDay,
      timestamp: now.toISOString()
    };
  } catch (error) {
    console.error('Error getting real-time metrics:', error);
    throw new Error('Failed to get real-time metrics');
  }
};

module.exports = {
  trackResponseMetrics,
  getAIPerformanceAnalytics,
  getUserJourneyAnalytics,
  getConversionAnalytics,
  getRealTimeMetrics
}; 