const { BusinessPlan, User } = require('../models');
const openaiService = require('./openaiService');

// Enhance idea data with AI analysis
const enhanceIdeaData = async (ideaData) => {
  try {
    const prompt = `Analyze and enhance this business idea data. Provide detailed insights, potential challenges, and opportunities:

Business Idea: ${ideaData.businessIdea || 'Not provided'}
Industry: ${ideaData.industry || 'Not provided'}
Target Market: ${ideaData.targetMarket || 'Not provided'}
Unique Value Proposition: ${ideaData.uniqueValueProposition || 'Not provided'}

Please provide:
1. Strengths and opportunities
2. Potential challenges and risks
3. Market positioning recommendations
4. Competitive advantages
5. Scalability potential
6. Innovation opportunities

Format the response as structured JSON.`;

    const enhancedAnalysis = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...ideaData,
      enhancedAnalysis: enhancedAnalysis,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Enhance idea data error:', error);
    return ideaData;
  }
};

// Analyze market data with AI
const analyzeMarket = async (marketData) => {
  try {
    const prompt = `Conduct a comprehensive market analysis for this business:

Industry: ${marketData.industry || 'Not provided'}
Target Market Size: ${marketData.targetMarketSize || 'Not provided'}
Competitors: ${marketData.competitors || 'Not provided'}
Market Trends: ${marketData.marketTrends || 'Not provided'}
Customer Segments: ${marketData.customerSegments || 'Not provided'}

Please provide:
1. Market size and growth potential
2. Competitive landscape analysis
3. Customer segmentation insights
4. Market entry strategies
5. Pricing strategy recommendations
6. Distribution channel analysis
7. Market risks and opportunities

Format the response as structured JSON.`;

    const marketAnalysis = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...marketData,
      marketAnalysis: marketAnalysis,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Analyze market error:', error);
    return marketData;
  }
};

// Generate financial projections
const generateFinancialProjections = async (financeData) => {
  try {
    const prompt = `Generate comprehensive financial projections for this business:

Startup Costs: ${financeData.startupCosts || 'Not provided'}
Revenue Model: ${financeData.revenueModel || 'Not provided'}
Pricing Strategy: ${financeData.pricingStrategy || 'Not provided'}
Expected Revenue: ${financeData.expectedRevenue || 'Not provided'}
Operating Costs: ${financeData.operatingCosts || 'Not provided'}

Please provide:
1. 3-year financial projections
2. Break-even analysis
3. Cash flow projections
4. Funding requirements
5. Revenue growth strategies
6. Cost optimization recommendations
7. Financial risk assessment
8. Key performance indicators (KPIs)

Format the response as structured JSON with detailed calculations.`;

    const financialProjections = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...financeData,
      financialProjections: financialProjections,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Generate financial projections error:', error);
    return financeData;
  }
};

// Generate marketing strategy
const generateMarketingStrategy = async (marketingData) => {
  try {
    const prompt = `Develop a comprehensive marketing strategy for this business:

Product/Service: ${marketingData.productService || 'Not provided'}
Target Audience: ${marketingData.targetAudience || 'Not provided'}
Brand Positioning: ${marketingData.brandPositioning || 'Not provided'}
Marketing Budget: ${marketingData.marketingBudget || 'Not provided'}
Channels: ${marketingData.channels || 'Not provided'}

Please provide:
1. Brand strategy and positioning
2. Digital marketing plan
3. Content marketing strategy
4. Social media strategy
5. Customer acquisition strategies
6. Customer retention strategies
7. Marketing budget allocation
8. Performance metrics and KPIs
9. Marketing timeline and milestones

Format the response as structured JSON.`;

    const marketingStrategy = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...marketingData,
      marketingStrategy: marketingStrategy,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Generate marketing strategy error:', error);
    return marketingData;
  }
};

// Generate HR plan
const generateHRPlan = async (hrData) => {
  try {
    const prompt = `Create a comprehensive human resources plan for this business:

Business Type: ${hrData.businessType || 'Not provided'}
Team Size: ${hrData.teamSize || 'Not provided'}
Key Roles: ${hrData.keyRoles || 'Not provided'}
Skills Required: ${hrData.skillsRequired || 'Not provided'}
Budget: ${hrData.budget || 'Not provided'}

Please provide:
1. Organizational structure
2. Job descriptions and requirements
3. Recruitment strategy
4. Compensation and benefits plan
5. Training and development programs
6. Performance management system
7. Employee retention strategies
8. HR policies and procedures
9. Compliance requirements
10. HR technology recommendations

Format the response as structured JSON.`;

    const hrPlan = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...hrData,
      hrPlan: hrPlan,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Generate HR plan error:', error);
    return hrData;
  }
};

// Generate legal recommendations
const generateLegalRecommendations = async (legalData) => {
  try {
    const prompt = `Provide comprehensive legal recommendations for this business:

Business Type: ${legalData.businessType || 'Not provided'}
Industry: ${legalData.industry || 'Not provided'}
Location: ${legalData.location || 'Not provided'}
Business Structure: ${legalData.businessStructure || 'Not provided'}
Operations: ${legalData.operations || 'Not provided'}

Please provide:
1. Recommended business structure
2. Required licenses and permits
3. Intellectual property protection
4. Employment law compliance
5. Contract templates needed
6. Data protection and privacy
7. Tax obligations and structure
8. Insurance requirements
9. Regulatory compliance
10. Legal risk mitigation strategies

Format the response as structured JSON.`;

    const legalRecommendations = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      ...legalData,
      legalRecommendations: legalRecommendations,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Generate legal recommendations error:', error);
    return legalData;
  }
};

// Generate complete business plan document
const generateCompleteBusinessPlan = async (businessPlan) => {
  try {
    const prompt = `Generate a complete, professional business plan document based on the following data:

EXECUTIVE SUMMARY
Business Idea: ${businessPlan.ideaData?.businessIdea || 'Not provided'}
Industry: ${businessPlan.ideaData?.industry || 'Not provided'}

MARKET ANALYSIS
${JSON.stringify(businessPlan.marketData, null, 2)}

FINANCIAL PROJECTIONS
${JSON.stringify(businessPlan.financeData, null, 2)}

MARKETING STRATEGY
${JSON.stringify(businessPlan.marketingData, null, 2)}

HUMAN RESOURCES
${JSON.stringify(businessPlan.hrData, null, 2)}

LEGAL STRUCTURE
${JSON.stringify(businessPlan.legalData, null, 2)}

Please create a comprehensive business plan document with:
1. Executive Summary
2. Company Description
3. Market Analysis
4. Organization and Management
5. Service or Product Line
6. Marketing and Sales Strategy
7. Funding Requirements
8. Financial Projections
9. Implementation Timeline
10. Risk Analysis
11. Appendices

Format as a professional business plan document with proper sections, formatting, and executive summary.`;

    const completePlan = await openaiService.generateResponseFromPrompt(prompt);
    
    return {
      document: completePlan,
      generatedAt: new Date().toISOString(),
      businessPlanId: businessPlan.id,
      version: '1.0'
    };
  } catch (error) {
    console.error('Generate complete business plan error:', error);
    throw new Error('Failed to generate complete business plan');
  }
};

// Get business plan statistics
const getBusinessPlanStats = async () => {
  try {
    const stats = await BusinessPlan.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status']
    });

    const totalPlans = await BusinessPlan.count();
    const completedPlans = await BusinessPlan.count({
      where: { status: 'completed' }
    });
    const inProgressPlans = await BusinessPlan.count({
      where: { status: 'in_progress' }
    });

    return {
      total: totalPlans,
      completed: completedPlans,
      inProgress: inProgressPlans,
      draft: totalPlans - completedPlans - inProgressPlans,
      completionRate: totalPlans > 0 ? Math.round((completedPlans / totalPlans) * 100) : 0
    };
  } catch (error) {
    console.error('Get business plan stats error:', error);
    throw error;
  }
};

// Get recent business plans
const getRecentBusinessPlans = async (limit = 10) => {
  try {
    const plans = await BusinessPlan.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'phone', 'name']
      }],
      order: [['updatedAt', 'DESC']],
      limit: parseInt(limit)
    });

    return plans;
  } catch (error) {
    console.error('Get recent business plans error:', error);
    throw error;
  }
};

// Extract and update business details from conversation in real-time
const extractAndUpdateBusinessDetails = async (userId, messages) => {
  try {
    // Get user's business plan
    let businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    // Create business plan if it doesn't exist
    if (!businessPlan) {
      businessPlan = await BusinessPlan.create({
        userId,
        status: 'draft'
      });
    }

    // Validate messages array
    if (!Array.isArray(messages) || messages.length === 0) {
      console.log('No valid messages to process for business plan extraction');
      return;
    }

    // Analyze the conversation to extract business information
    const conversationText = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
    
    const extractionPrompt = `Analyze this WhatsApp conversation and extract business plan information. 
    Return a JSON object with the following structure:
    {
      "ideaData": {
        "businessIdea": "extracted business idea",
        "industry": "extracted industry",
        "targetMarket": "extracted target market",
        "uniqueValueProposition": "extracted unique value proposition"
      },
      "marketData": {
        "industry": "extracted industry",
        "targetMarketSize": "extracted market size",
        "competitors": "extracted competitors",
        "marketTrends": "extracted market trends",
        "customerSegments": "extracted customer segments"
      },
      "financeData": {
        "startupCosts": "extracted startup costs",
        "revenueModel": "extracted revenue model",
        "pricingStrategy": "extracted pricing strategy",
        "expectedRevenue": "extracted expected revenue",
        "operatingCosts": "extracted operating costs"
      },
      "marketingData": {
        "productService": "extracted product/service description",
        "targetAudience": "extracted target audience",
        "brandPositioning": "extracted brand positioning",
        "marketingBudget": "extracted marketing budget",
        "channels": "extracted marketing channels"
      },
      "hrData": {
        "businessType": "extracted business type",
        "teamSize": "extracted team size",
        "keyRoles": "extracted key roles",
        "skillsRequired": "extracted skills required",
        "budget": "extracted HR budget"
      },
      "legalData": {
        "businessType": "extracted business type",
        "industry": "extracted industry",
        "location": "extracted location",
        "businessStructure": "extracted business structure",
        "operations": "extracted operations description"
      }
    }

    Only include fields that are actually mentioned in the conversation. If a section is not mentioned, omit it from the JSON.

    Conversation:
    ${conversationText}`;

    const extractedData = await openaiService.generateResponseFromPrompt(extractionPrompt);
    
    // Parse the extracted data
    let parsedData;
    try {
      // Try to extract JSON from the response
      const jsonMatch = extractedData.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0]);
      } else {
        console.log('No valid JSON found in extraction response:', extractedData.substring(0, 200));
        return;
      }
    } catch (parseError) {
      console.error('Error parsing extracted data:', parseError);
      console.error('Raw response:', extractedData.substring(0, 500));
      return;
    }

    // Update business plan with extracted data
    const updates = {};
    
    if (parsedData.ideaData && Object.keys(parsedData.ideaData).length > 0) {
      updates.ideaData = {
        ...businessPlan.ideaData,
        ...parsedData.ideaData
      };
      updates.ideaCompleted = true;
    }
    
    if (parsedData.marketData && Object.keys(parsedData.marketData).length > 0) {
      updates.marketData = {
        ...businessPlan.marketData,
        ...parsedData.marketData
      };
      updates.marketCompleted = true;
    }
    
    if (parsedData.financeData && Object.keys(parsedData.financeData).length > 0) {
      updates.financeData = {
        ...businessPlan.financeData,
        ...parsedData.financeData
      };
      updates.financeCompleted = true;
    }
    
    if (parsedData.marketingData && Object.keys(parsedData.marketingData).length > 0) {
      updates.marketingData = {
        ...businessPlan.marketingData,
        ...parsedData.marketingData
      };
      updates.marketingCompleted = true;
    }
    
    if (parsedData.hrData && Object.keys(parsedData.hrData).length > 0) {
      updates.hrData = {
        ...businessPlan.hrData,
        ...parsedData.hrData
      };
      updates.hrCompleted = true;
    }
    
    if (parsedData.legalData && Object.keys(parsedData.legalData).length > 0) {
      updates.legalData = {
        ...businessPlan.legalData,
        ...parsedData.legalData
      };
      updates.legalCompleted = true;
    }

    // Update status if any step was completed
    if (Object.keys(updates).length > 0) {
      updates.status = 'in_progress';
      await businessPlan.update(updates);
      console.log(`Business plan updated for user ${userId}`);
    }

  } catch (error) {
    console.error('Error extracting and updating business details:', error);
    throw error;
  }
};

// Real-time update specific business plan step
const updateBusinessPlanStepFromConversation = async (userId, step, data) => {
  try {
    let businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      businessPlan = await BusinessPlan.create({
        userId,
        status: 'draft'
      });
    }

    const stepDataField = `${step}Data`;
    const stepCompletedField = `${step}Completed`;

    await businessPlan.update({
      [stepDataField]: {
        ...businessPlan[stepDataField],
        ...data
      },
      [stepCompletedField]: true,
      status: 'in_progress'
    });

    return businessPlan;
  } catch (error) {
    console.error(`Error updating ${step} step:`, error);
    throw error;
  }
};

// Get business plan progress for a specific user
const getBusinessPlanProgress = async (userId) => {
  try {
    const businessPlan = await BusinessPlan.findOne({
      where: { userId }
    });

    if (!businessPlan) {
      return {
        status: 'draft',
        progress: 0,
        steps: {
          idea: false,
          market: false,
          finance: false,
          marketing: false,
          hr: false,
          legal: false
        }
      };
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

    return {
      status: businessPlan.status,
      progress,
      steps,
      businessPlan
    };
  } catch (error) {
    console.error('Error getting business plan progress:', error);
    throw error;
  }
};

// Auto-save business plan data from conversation
const autoSaveFromConversation = async (userId, conversation) => {
  try {
    const lastMessage = conversation[conversation.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return;
    }

    // Analyze the last user message for business plan updates
    const analysisPrompt = `Analyze this user message and determine if it contains business plan information.
    Message: "${lastMessage.content}"
    
    Return a JSON object indicating which business plan sections this message might update:
    {
      "idea": boolean,
      "market": boolean,
      "finance": boolean,
      "marketing": boolean,
      "hr": boolean,
      "legal": boolean,
      "extractedData": {
        // Any specific data that can be extracted
      }
    }`;

    const analysis = await openaiService.generateResponseFromPrompt(analysisPrompt);
    
    try {
      const parsedAnalysis = JSON.parse(analysis);
      
      if (parsedAnalysis.extractedData && Object.keys(parsedAnalysis.extractedData).length > 0) {
        // Update the relevant business plan sections
        for (const [step, hasData] of Object.entries(parsedAnalysis)) {
          if (step !== 'extractedData' && hasData && parsedAnalysis.extractedData[step]) {
            await updateBusinessPlanStepFromConversation(userId, step, parsedAnalysis.extractedData[step]);
          }
        }
      }
    } catch (parseError) {
      console.error('Error parsing analysis:', parseError);
      console.error('Raw analysis response:', analysis.substring(0, 500));
    }

  } catch (error) {
    console.error('Error in auto-save from conversation:', error);
  }
};

module.exports = {
  enhanceIdeaData,
  analyzeMarket,
  generateFinancialProjections,
  generateMarketingStrategy,
  generateHRPlan,
  generateLegalRecommendations,
  generateCompleteBusinessPlan,
  getBusinessPlanStats,
  getRecentBusinessPlans,
  extractAndUpdateBusinessDetails,
  updateBusinessPlanStepFromConversation,
  getBusinessPlanProgress,
  autoSaveFromConversation
};
