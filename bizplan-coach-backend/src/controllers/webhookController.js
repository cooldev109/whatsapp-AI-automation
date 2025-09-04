const openaiService = require('../services/openaiService');
const whatsappService = require('../services/whatsappService');
const userService = require('../services/userService');
const businessPlanService = require('../services/businessPlanService');
const realtimeService = require('../services/realtimeService');
const axios = require('axios');
const { formatPhoneForWhatsApp } = require('../utils/helpers');

// Handle incoming WhatsApp messages
const handleIncomingMessage = async (req, res) => {
  try {
    const { From, Body } = req.body;
    console.log("From: ", From);
    
    // await axios.post('https://webhook.site/63c13e81-2802-4af2-9516-904055bdc54b', req.body);
    // Extract phone number from Twilio format (whatsapp:+1234567890)
    let userPhone = From.replace('whatsapp:', '');
    userPhone = formatPhoneForWhatsApp(userPhone);
    console.log(`Incoming message from ${userPhone}: ${Body}`);

    // Find or create user
    const user = await userService.findOrCreateUser(userPhone);

    // Save user message
    await userService.saveUserMessage(user.id, Body);

    // Check if user is paid
    if (user.status === 'free') {
      // Send payment link
      await whatsappService.sendPaymentLink(userPhone);
      console.log(`Payment link sent to ${userPhone}`);
      
      return res.status(200).send('OK');
    }

    // Get conversation history (last 15 messages for better context)
    const messages = await userService.getConversationHistory(user.id, 15);

    // Get business plan progress for enhanced context
    let businessPlanContext = null;
    try {
      const businessPlanProgress = await businessPlanService.getBusinessPlanProgress(user.id);
      businessPlanContext = businessPlanProgress;
      console.log('Business plan context loaded:', businessPlanProgress.status);
    } catch (error) {
      console.error('Error loading business plan context:', error);
    }

    // Analyze conversation context to determine current step and user profile
    const contextAnalysis = await openaiService.analyzeConversationContext(messages);
    
    console.log('Conversation context analysis:', contextAnalysis);

    // Generate AI response with enhanced context including business plan data
    const enhancedContext = {
      ...contextAnalysis,
      businessPlan: businessPlanContext
    };
    
    const aiResponse = await openaiService.generateResponse(messages, enhancedContext);

    // Save AI response
    await userService.saveAIResponse(user.id, aiResponse);

    // Handle real-time business plan updates from WhatsApp conversation
    try {
      await realtimeService.handleWhatsAppUpdate(user.id, messages);
      console.log(`Real-time business plan update processed for user ${user.id}`);
    } catch (updateError) {
      console.error('Error processing real-time update:', updateError);
      // Don't fail the entire request if business plan update fails
    }

    // Send response via WhatsApp
    await whatsappService.sendWhatsAppMessage(userPhone, aiResponse);

    console.log(`AI response sent to ${userPhone}`);

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    
    // Try to send error message to user
    try {
      const userPhone = req.body.From?.replace('whatsapp:', '');
      if (userPhone) {
        await whatsappService.sendErrorMessage(userPhone);
      }
    } catch (sendError) {
      console.error('Failed to send error message:', sendError);
    }
    
    res.status(500).send('Error');
  }
};

// Handle real-time business plan updates from any source
const handleBusinessPlanUpdate = async (req, res) => {
  try {
    const { userId, step, data, source = 'dashboard' } = req.body;
    
    if (!userId || !step || !data) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, step, data'
      });
    }

    // Process the update using real-time service
    let result;
    switch (source) {
      case 'dashboard':
        result = await realtimeService.handleDashboardUpdate(userId, step, data);
        break;
      case 'api':
        result = await realtimeService.handleAPIUpdate(userId, step, data);
        break;
      default:
        result = await realtimeService.processRealTimeUpdate(userId, step, data, source);
    }

    // Log the update
    console.log(`Business plan ${step} step updated for user ${userId} via ${source}`);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Business plan update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update business plan'
    });
  }
};

// Handle real-time progress sync
const syncBusinessPlanProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const progress = await realtimeService.trackProgress(userId);
    
    res.json({
      success: true,
      data: progress
    });

  } catch (error) {
    console.error('Progress sync error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync progress'
    });
  }
};

// Handle auto-save functionality
const handleAutoSave = async (req, res) => {
  try {
    const { userId, data, context = 'general' } = req.body;
    
    if (!userId || !data) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, data'
      });
    }

    const result = await realtimeService.autoSave(userId, data, context);
    
    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Auto-save error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to auto-save'
    });
  }
};

// Get latest updates for a user
const getLatestUpdates = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const updates = realtimeService.getLatestUpdates(userId);
    
    res.json({
      success: true,
      data: updates
    });

  } catch (error) {
    console.error('Get latest updates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get latest updates'
    });
  }
};

// Handle batch updates
const handleBatchUpdates = async (req, res) => {
  try {
    const { updates } = req.body;
    
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Updates array is required'
      });
    }

    const results = await realtimeService.batchProcessUpdates(updates);
    
    res.json({
      success: true,
      data: results
    });

  } catch (error) {
    console.error('Batch updates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process batch updates'
    });
  }
};

module.exports = {
  handleIncomingMessage,
  handleBusinessPlanUpdate,
  syncBusinessPlanProgress,
  handleAutoSave,
  getLatestUpdates,
  handleBatchUpdates
}; 