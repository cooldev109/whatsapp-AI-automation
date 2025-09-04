const { User, Message } = require('../models');

/**
 * Find or create user by phone number
 * @param {string} phone - User phone number
 * @returns {Promise<Object>} - User object
 */
const findOrCreateUser = async (phone) => {
  try {
    let user = await User.findOne({ where: { phoneNumber: phone } });
    
    if (!user) {
      user = await User.create({
        phoneNumber: phone,
        status: 'free'
      });
      console.log(`New user created: ${phone}`);
    }
    
    return user;  
  } catch (error) {
    console.error('Error finding or creating user:', error);
    throw new Error('Failed to find or create user');
  }
};

/**
 * Get user conversation history
 * @param {string} userId - User ID
 * @param {number} limit - Number of messages to retrieve
 * @returns {Promise<Array>} - Array of messages
 */
const getConversationHistory = async (userId, limit = 10) => {
  try {
    const messages = await Message.findAll({
      where: { userId },
      order: [['createdAt', 'ASC']],
      limit
    });
    
    return messages;
  } catch (error) {
    console.error('Error getting conversation history:', error);
    throw new Error('Failed to get conversation history');
  }
};

/**
 * Save user message
 * @param {string} userId - User ID
 * @param {string} content - Message content
 * @returns {Promise<Object>} - Saved message
 */
const saveUserMessage = async (userId, content) => {
  try {
    const message = await Message.create({
      userId,
      role: 'user',
      content
    });
    
    return message;
  } catch (error) {
    console.error('Error saving user message:', error);
    throw new Error('Failed to save user message');
  }
};

/**
 * Save AI response
 * @param {string} userId - User ID
 * @param {string} content - AI response content
 * @returns {Promise<Object>} - Saved message
 */
const saveAIResponse = async (userId, content) => {
  try {
    const message = await Message.create({
      userId,
      role: 'assistant',
      content
    });
    
    return message;
  } catch (error) {
    console.error('Error saving AI response:', error);
    throw new Error('Failed to save AI response');
  }
};

/**
 * Update user payment status
 * @param {string} phone - User phone number
 * @param {string} status - New status ('free' or 'paid')
 * @returns {Promise<Object>} - Updated user
 */
const updateUserStatus = async (phone, status) => {
  try {
    const user = await User.findOne({ where: { phoneNumber: phone } });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    await user.update({ status });
    console.log(`User ${phone} status updated to ${status}`);
    
    return user;
  } catch (error) {
    console.error('Error updating user status:', error);
    throw new Error('Failed to update user status');
  }
};

/**
 * Get user statistics
 * @returns {Promise<Object>} - User statistics
 */
const getUserStats = async () => {
  try {
    const totalUsers = await User.count();
    const paidUsers = await User.count({ where: { status: 'paid' } });
    const freeUsers = await User.count({ where: { status: 'free' } });
    
    return {
      total: totalUsers,
      paid: paidUsers,
      free: freeUsers,
      conversionRate: totalUsers > 0 ? ((paidUsers / totalUsers) * 100).toFixed(2) : 0
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    throw new Error('Failed to get user statistics');
  }
};

module.exports = {
  findOrCreateUser,
  getConversationHistory,
  saveUserMessage,
  saveAIResponse,
  updateUserStatus,
  getUserStats
}; 