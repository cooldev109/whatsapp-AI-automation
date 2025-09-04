const analyticsService = require('../services/analyticsService');
const { authenticateToken } = require('../middleware/auth');

/**
 * Get AI performance analytics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAIPerformance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filters = { startDate, endDate };
    
    const analytics = await analyticsService.getAIPerformanceAnalytics(filters);
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get AI performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI performance analytics'
    });
  }
};

/**
 * Get user journey analytics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getUserJourney = async (req, res) => {
  try {
    const analytics = await analyticsService.getUserJourneyAnalytics();
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get user journey error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user journey analytics'
    });
  }
};

/**
 * Get conversion analytics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getConversionAnalytics = async (req, res) => {
  try {
    const analytics = await analyticsService.getConversionAnalytics();
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get conversion analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversion analytics'
    });
  }
};

/**
 * Get real-time metrics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getRealTimeMetrics = async (req, res) => {
  try {
    const metrics = await analyticsService.getRealTimeMetrics();
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    console.error('Get real-time metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get real-time metrics'
    });
  }
};

/**
 * Get comprehensive dashboard analytics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDashboardAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filters = { startDate, endDate };
    
    // Get all analytics in parallel
    const [aiPerformance, userJourney, conversion, realTime] = await Promise.all([
      analyticsService.getAIPerformanceAnalytics(filters),
      analyticsService.getUserJourneyAnalytics(),
      analyticsService.getConversionAnalytics(),
      analyticsService.getRealTimeMetrics()
    ]);
    
    const dashboardData = {
      aiPerformance,
      userJourney,
      conversion,
      realTime,
      summary: {
        totalUsers: conversion.totalUsers,
        activeUsers: realTime.activeUsersLastHour,
        conversionRate: conversion.conversionRate,
        planCompletionRate: userJourney.planCompletionRate,
        messagesToday: realTime.messagesLastDay,
        newUsersToday: realTime.newUsersLastDay
      }
    };
    
    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard analytics'
    });
  }
};

module.exports = {
  getAIPerformance,
  getUserJourney,
  getConversionAnalytics,
  getRealTimeMetrics,
  getDashboardAnalytics
}; 