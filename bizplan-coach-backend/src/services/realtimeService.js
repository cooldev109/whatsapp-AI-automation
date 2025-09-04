const { BusinessPlan, User } = require('../models');
const businessPlanService = require('./businessPlanService');
const openaiService = require('./openaiService');

// Real-time update queue for processing updates
const updateQueue = new Map();

// Process real-time business plan updates
const processRealTimeUpdate = async (userId, step, data, source = 'api') => {
  try {
    console.log(`Processing real-time update for user ${userId}, step: ${step}, source: ${source}`);

    // Get or create business plan
    let businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      businessPlan = await BusinessPlan.create({
        userId,
        status: 'draft'
      });
    }

    // Update the specific step
    const stepDataField = `${step}Data`;
    const stepCompletedField = `${step}Completed`;

    // Enhance data with AI if it's a new step
    let enhancedData = data;
    if (!businessPlan[stepCompletedField]) {
      switch (step) {
        case 'idea':
          enhancedData = await businessPlanService.enhanceIdeaData(data);
          break;
        case 'market':
          enhancedData = await businessPlanService.analyzeMarket(data);
          break;
        case 'finance':
          enhancedData = await businessPlanService.generateFinancialProjections(data);
          break;
        case 'marketing':
          enhancedData = await businessPlanService.generateMarketingStrategy(data);
          break;
        case 'hr':
          enhancedData = await businessPlanService.generateHRPlan(data);
          break;
        case 'legal':
          enhancedData = await businessPlanService.generateLegalRecommendations(data);
          break;
      }
    }

    // Update business plan
    await businessPlan.update({
      [stepDataField]: {
        ...businessPlan[stepDataField],
        ...enhancedData
      },
      [stepCompletedField]: true,
      status: 'in_progress'
    });

    // Check if all steps are completed
    const allStepsCompleted = [
      businessPlan.ideaCompleted,
      businessPlan.marketCompleted,
      businessPlan.financeCompleted,
      businessPlan.marketingCompleted,
      businessPlan.hrCompleted,
      businessPlan.legalCompleted
    ].every(Boolean);

    if (allStepsCompleted) {
      await businessPlan.update({ status: 'completed' });
    }

    // Get updated progress
    const progress = await businessPlanService.getBusinessPlanProgress(userId);

    // Emit real-time update event (for WebSocket implementation)
    emitBusinessPlanUpdate(userId, {
      step,
      data: enhancedData,
      progress,
      source
    });

    return {
      businessPlan: await businessPlan.reload(),
      progress
    };

  } catch (error) {
    console.error('Error processing real-time update:', error);
    throw error;
  }
};

// Handle WhatsApp conversation updates
const handleWhatsAppUpdate = async (userId, messages) => {
  try {
    // Extract business plan data from conversation
    await businessPlanService.extractAndUpdateBusinessDetails(userId, messages);
    
    // Get updated progress
    const progress = await businessPlanService.getBusinessPlanProgress(userId);
    
    // Emit update event
    emitBusinessPlanUpdate(userId, {
      step: 'conversation',
      data: { messages: messages.length },
      progress,
      source: 'whatsapp'
    });

    return progress;

  } catch (error) {
    console.error('Error handling WhatsApp update:', error);
    throw error;
  }
};

// Handle dashboard form updates
const handleDashboardUpdate = async (userId, step, formData) => {
  try {
    return await processRealTimeUpdate(userId, step, formData, 'dashboard');
  } catch (error) {
    console.error('Error handling dashboard update:', error);
    throw error;
  }
};

// Handle API updates
const handleAPIUpdate = async (userId, step, apiData) => {
  try {
    return await processRealTimeUpdate(userId, step, apiData, 'api');
  } catch (error) {
    console.error('Error handling API update:', error);
    throw error;
  }
};

// Auto-save functionality
const autoSave = async (userId, data, context = 'general') => {
  try {
    // Analyze the data to determine which step it belongs to
    const analysisPrompt = `Analyze this data and determine which business plan step it belongs to:
    
    Data: ${JSON.stringify(data)}
    Context: ${context}
    
    Return a JSON object:
    {
      "step": "idea|market|finance|marketing|hr|legal",
      "confidence": 0.0-1.0,
      "extractedData": {
        // The relevant data for the step
      }
    }`;

    const analysis = await openaiService.generateResponseFromPrompt(analysisPrompt);
    
    try {
      const parsedAnalysis = JSON.parse(analysis);
      
      if (parsedAnalysis.confidence > 0.7 && parsedAnalysis.step) {
        return await processRealTimeUpdate(
          userId, 
          parsedAnalysis.step, 
          parsedAnalysis.extractedData, 
          'auto-save'
        );
      }
    } catch (parseError) {
      console.error('Error parsing auto-save analysis:', parseError);
    }

  } catch (error) {
    console.error('Error in auto-save:', error);
  }
};

// Real-time progress tracking
const trackProgress = async (userId) => {
  try {
    const progress = await businessPlanService.getBusinessPlanProgress(userId);
    
    // Emit progress update
    emitProgressUpdate(userId, progress);
    
    return progress;
  } catch (error) {
    console.error('Error tracking progress:', error);
    throw error;
  }
};

// Emit business plan update event (placeholder for WebSocket implementation)
const emitBusinessPlanUpdate = (userId, updateData) => {
  // This would integrate with WebSocket or Server-Sent Events
  console.log(`Business plan update for user ${userId}:`, updateData);
  
  // For now, we'll just log the update
  // In a real implementation, this would emit to connected clients
  global.businessPlanUpdates = global.businessPlanUpdates || new Map();
  global.businessPlanUpdates.set(userId, {
    ...updateData,
    timestamp: new Date().toISOString()
  });
};

// Emit progress update event
const emitProgressUpdate = (userId, progress) => {
  console.log(`Progress update for user ${userId}:`, progress);
  
  global.progressUpdates = global.progressUpdates || new Map();
  global.progressUpdates.set(userId, {
    ...progress,
    timestamp: new Date().toISOString()
  });
};

// Get latest updates for a user
const getLatestUpdates = (userId) => {
  const businessPlanUpdate = global.businessPlanUpdates?.get(userId);
  const progressUpdate = global.progressUpdates?.get(userId);
  
  return {
    businessPlanUpdate,
    progressUpdate
  };
};

// Batch process multiple updates
const batchProcessUpdates = async (updates) => {
  const results = [];
  
  for (const update of updates) {
    try {
      const result = await processRealTimeUpdate(
        update.userId,
        update.step,
        update.data,
        update.source
      );
      results.push({ success: true, data: result });
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
};

module.exports = {
  processRealTimeUpdate,
  handleWhatsAppUpdate,
  handleDashboardUpdate,
  handleAPIUpdate,
  autoSave,
  trackProgress,
  emitBusinessPlanUpdate,
  emitProgressUpdate,
  getLatestUpdates,
  batchProcessUpdates
}; 