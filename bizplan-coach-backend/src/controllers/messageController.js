const { Message, User } = require('../models');

// Get all messages (for admin dashboard)
const getAllMessages = async (req, res) => {
  try {
    const { page = 1, limit = 50, userId, role } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (userId) {
      whereClause.userId = userId;
    }
    if (role) {
      whereClause.role = role;
    }

    const { count, rows: messages } = await Message.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'status']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get messages'
    });
  }
};

// Get messages by user ID
const getMessagesByUser = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows: messages } = await Message.findAndCountAll({
      where: { userId: req.params.userId },
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'status']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get messages by user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get messages'
    });
  }
};

// Get message by ID
const getMessageById = async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'status']
      }]
    });
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      data: {
        message
      }
    });
  } catch (error) {
    console.error('Get message by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get message'
    });
  }
};

// Delete message
const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    await message.destroy();

    console.log(`Message deleted: ${message.id}`);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete message'
    });
  }
};

// Get message statistics
const getMessageStats = async (req, res) => {
  try {
    const totalMessages = await Message.count();
    const userMessages = await Message.count({ where: { role: 'user' } });
    const assistantMessages = await Message.count({ where: { role: 'assistant' } });
    
    // Get messages by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentMessages = await Message.count({
      where: {
        createdAt: {
          [require('sequelize').Op.gte]: sevenDaysAgo
        }
      }
    });

    res.json({
      success: true,
      data: {
        total: totalMessages,
        user: userMessages,
        assistant: assistantMessages,
        recent: recentMessages,
        averagePerDay: totalMessages > 0 ? (totalMessages / 7).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('Get message stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get message statistics'
    });
  }
};

module.exports = {
  getAllMessages,
  getMessagesByUser,
  getMessageById,
  deleteMessage,
  getMessageStats
}; 