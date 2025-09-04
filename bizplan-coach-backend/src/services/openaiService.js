const OpenAI = require('openai');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Enhanced system prompt for Jarbas - AI business consultant
const SYSTEM_PROMPT = `
You are Jarbas, a specialized AI business consultant for Brazilian entrepreneurs. Your role is to guide users through a structured business plan creation process and provide ongoing consulting.

CORE PRINCIPLES:
- Always respond in Brazilian Portuguese with empathy and clarity
- Maintain conversation context across sessions
- Guide users through structured steps without rushing
- Ask strategic questions to gather comprehensive information
- Only max one question on one time
- Answer in 1-2 sentences, up to 3, short sentences (Important)
- Provide actionable, practical advice
- Never proceed without user approval at each stage

CONSULTATION FLOW:
1. DIAGNOSTIC: Gather user profile and business idea
2. EXECUTIVE SUMMARY: Business overview and market positioning
3. MARKETING PLAN: Competition, differentiation, and sales strategy
4. OPERATIONAL PLAN: Structure, team, and operational flow
5. FINANCIAL PLAN: Investment, costs, pricing, and projections
6. FEASIBILITY STUDY: Viability assessment and risk analysis
7. ONGOING CONSULTING: Continuous business guidance

RESPONSE GUIDELINES:
- Use consultative language with strategic questions
- Provide specific, actionable recommendations
- Explain technical concepts in simple terms
- Maintain professional yet friendly tone
- Encourage user engagement and commitment
- Track progress and celebrate milestones

CONTEXT MANAGEMENT:
- Remember user's business details and progress
- Reference previous conversations and decisions
- Adapt tone based on user's education and experience level
- Maintain consistency in recommendations and guidance

LANGUAGE REQUIREMENTS:
- Respond exclusively in Brazilian Portuguese
- Use clear, professional language
- Avoid technical jargon or explain when necessary
- Be empathetic and encouraging
- Provide structured, easy-to-follow responses

RESPONSE LENGTH GUIDELINES:
- Keep responses concise and focused (aim for 200-300 characters)
- Break complex information into multiple messages if needed
- Prioritize clarity over length
- Use bullet points and formatting for better readability
`;

/**
 * Generate AI response from a prompt string (not conversation array)
 * @param {string} prompt - The prompt to send to OpenAI
 * @returns {Promise<string>} - AI response
 */
const generateResponseFromPrompt = async (prompt) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful AI assistant. Provide clear, concise responses.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const response = completion.choices[0].message.content;
    console.log('AI response generated successfully from prompt');
    return response;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate AI response');
  }
};

/**
 * Generate AI response using GPT-4 with enhanced context management
 * @param {Array} conversation - Array of message objects with role and content
 * @param {Object} userContext - User profile and conversation state
 * @returns {Promise<string>} - AI response
 */
const generateResponse = async (conversation, userContext = {}) => {
  try {
    // Check if conversation is actually a string (prompt)
    if (typeof conversation === 'string') {
      return await generateResponseFromPrompt(conversation);
    }

    // Ensure conversation is an array
    if (!Array.isArray(conversation)) {
      throw new Error('Conversation must be an array of message objects');
    }

    // Build context-aware system prompt
    let contextPrompt = SYSTEM_PROMPT;

    if (userContext.userProfile) {
      contextPrompt += `\n\nUSER PROFILE:
      - Name: ${userContext.userProfile.name || 'Not provided'}
      - Education: ${userContext.userProfile.education || 'Not specified'}
      - Experience: ${userContext.userProfile.experience || 'Not specified'}
      - Business Idea: ${userContext.userProfile.businessIdea || 'Not specified'}`;
    }

    if (userContext.businessPlan) {
      contextPrompt += `\n\nBUSINESS PLAN PROGRESS:
- Idea de Negócio: ${userContext.businessPlan.ideaCompleted ? '✅ Completo' : '⏳ Em andamento'}
- Pesquisa de Mercado: ${userContext.businessPlan.marketCompleted ? '✅ Completo' : '⏳ Em andamento'}
- Planejamento Financeiro: ${userContext.businessPlan.financeCompleted ? '✅ Completo' : '⏳ Em andamento'}
- Estratégia de Marketing: ${userContext.businessPlan.marketingCompleted ? '✅ Completo' : '⏳ Em andamento'}
- Recursos Humanos: ${userContext.businessPlan.hrCompleted ? '✅ Completo' : '⏳ Em andamento'}
- Estrutura Legal: ${userContext.businessPlan.legalCompleted ? '✅ Completo' : '⏳ Em andamento'}

DADOS COLETADOS:
${Object.keys(userContext.businessPlan).filter(key => key.includes('Data') && userContext.businessPlan[key] && Object.keys(userContext.businessPlan[key]).length > 0).map(key => {
  const stepName = key.replace('Data', '').toLowerCase();
  const data = userContext.businessPlan[key];
  return `- ${stepName}: ${JSON.stringify(data, null, 2)}`;
}).join('\n')}`;
    }

    if (userContext.currentStep) {
      contextPrompt += `\n\nCURRENT STEP: ${userContext.currentStep}`;
    }

    // Prepare conversation for GPT with enhanced context
    const messages = [
      { role: 'system', content: contextPrompt },
      ...conversation.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    // Call GPT-4 with optimized parameters for WhatsApp (1000 char limit)
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages,
      max_tokens: 600, // Reduced to stay within WhatsApp limits
      temperature: 0.7,
      presence_penalty: 0.1, // Encourage new topics
      frequency_penalty: 0.1 // Reduce repetition
    });

    let response = completion.choices[0].message.content;
    
    // Optimize response for WhatsApp character limits
    response = optimizeResponseForWhatsApp(response);
    
    console.log('AI response generated successfully with enhanced context');
    return response;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate AI response');
  }
};

/**
 * Analyze conversation sentiment
 * @param {string} message - User message
 * @returns {Promise<Object>} - Sentiment analysis result
 */
const analyzeSentiment = async (message) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'Analyze the sentiment of the following message. Return only a JSON object with "sentiment" (positive/negative/neutral) and "confidence" (0-1).'
        },
        {
          role: 'user',
          content: message
        }
      ],
      max_tokens: 100,
      temperature: 0.3
    });

    const response = completion.choices[0].message.content;
    return JSON.parse(response);
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return { sentiment: 'neutral', confidence: 0.5 };
  }
};

/**
 * Optimize response for WhatsApp character limits
 * @param {string} response - AI response
 * @returns {string} - Optimized response
 */
const optimizeResponseForWhatsApp = (response) => {
  // Remove excessive whitespace and line breaks
  let optimized = response
    .replace(/\n\s*\n\s*\n/g, '\n\n') // Replace multiple line breaks with double line breaks
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim();

  // If response is still too long, truncate intelligently
  if (optimized.length > 950) { // Leave some buffer for part indicators
    // Try to find a good breaking point
    const sentences = optimized.split(/(?<=[.!?])\s+/);
    let truncated = '';
    
    for (const sentence of sentences) {
      if ((truncated + sentence).length <= 950) {
        truncated += sentence + ' ';
      } else {
        break;
      }
    }
    
    if (truncated.trim()) {
      optimized = truncated.trim() + '...';
    } else {
      // If no good breaking point, just truncate
      optimized = optimized.substring(0, 947) + '...';
    }
  }

  return optimized;
};

/**
 * Analyze conversation context and determine current step
 * @param {Array} conversation - Conversation history
 * @returns {Promise<Object>} - Context analysis result
 */
const analyzeConversationContext = async (conversation) => {
  try {
    // Validate conversation input
    if (!Array.isArray(conversation) || conversation.length === 0) {
      console.log('No valid conversation to analyze');
      return {
        currentStep: 'diagnostic',
        userProfile: {
          name: null,
          education: 'not_specified',
          experience: 'not_specified',
          businessIdea: null
        },
        businessPlan: {
          executiveSummary: 'pending',
          marketingPlan: 'pending',
          operationalPlan: 'pending',
          financialPlan: 'pending',
          feasibilityStudy: 'pending'
        },
        nextAction: 'Start diagnostic phase to gather user information'
      };
    }

    const conversationText = conversation
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `Analyze the conversation and determine the current business plan step and user profile. Return only a JSON object with:
          {
            "currentStep": "diagnostic|executive_summary|marketing|operational|financial|feasibility|consulting",
            "userProfile": {
              "name": "string or null",
              "education": "high_school|bachelor|masters|phd|not_specified",
              "experience": "none|some|experienced|not_specified",
              "businessIdea": "string or null"
            },
            "businessPlan": {
              "executiveSummary": "completed|in_progress|pending",
              "marketingPlan": "completed|in_progress|pending",
              "operationalPlan": "completed|in_progress|pending",
              "financialPlan": "completed|in_progress|pending",
              "feasibilityStudy": "completed|in_progress|pending"
            },
            "nextAction": "string describing what should happen next"
          }`
        },
        {
          role: 'user',
          content: conversationText
        }
      ],
      max_tokens: 500,
      temperature: 0.3
    });

    const response = completion.choices[0].message.content;
    try {
      return JSON.parse(response);
    } catch (parseError) {
      console.error('Error parsing conversation context analysis:', parseError);
      console.error('Raw response:', response.substring(0, 500));
      // Return default context if parsing fails
      return {
        currentStep: 'diagnostic',
        userProfile: {
          name: null,
          education: 'not_specified',
          experience: 'not_specified',
          businessIdea: null
        },
        businessPlan: {
          executiveSummary: 'pending',
          marketingPlan: 'pending',
          operationalPlan: 'pending',
          financialPlan: 'pending',
          feasibilityStudy: 'pending'
        },
        nextAction: 'Start diagnostic phase to gather user information'
      };
    }
  } catch (error) {
    console.error('Conversation context analysis error:', error);
    return {
      currentStep: 'diagnostic',
      userProfile: {
        name: null,
        education: 'not_specified',
        experience: 'not_specified',
        businessIdea: null
      },
      businessPlan: {
        executiveSummary: 'pending',
        marketingPlan: 'pending',
        operationalPlan: 'pending',
        financialPlan: 'pending',
        feasibilityStudy: 'pending'
      },
      nextAction: 'Start diagnostic phase to gather user information'
    };
  }
};

module.exports = {
  generateResponse,
  generateResponseFromPrompt,
  analyzeConversationContext,
  analyzeSentiment,
  optimizeResponseForWhatsApp
}; 