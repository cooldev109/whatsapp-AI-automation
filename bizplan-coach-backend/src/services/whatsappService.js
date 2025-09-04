const twilio = require('twilio');
const { formatPhoneForWhatsApp } = require('../utils/helpers');

// Twilio configuration
const TWILIO_SID = process.env.TWILIO_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER;

// Initialize Twilio client
let twilioClient = null;
try {
  if (TWILIO_SID && TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(TWILIO_SID, TWILIO_AUTH_TOKEN);
    console.log('✅ Twilio WhatsApp service initialized');
  } else {
    console.warn('⚠️  Twilio credentials not found. WhatsApp functionality will be disabled.');
  }
} catch (error) {
  console.error('Failed to initialize Twilio:', error.message);
}

// Split message into chunks of max 1000 characters
const splitMessage = (message, maxLength = 1000) => {
  if (message.length <= maxLength) {
    return [message];
  }

  const chunks = [];
  let currentChunk = '';
  const sentences = message.split(/(?<=[.!?])\s+/);

  for (const sentence of sentences) {
    // If adding this sentence would exceed the limit
    if ((currentChunk + sentence).length > maxLength) {
      // If current chunk is not empty, save it and start a new one
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence + ' ';
      } else {
        // If current chunk is empty, split the sentence itself
        const words = sentence.split(' ');
        for (const word of words) {
          if ((currentChunk + word + ' ').length > maxLength) {
            if (currentChunk.trim()) {
              chunks.push(currentChunk.trim());
              currentChunk = word + ' ';
            } else {
              // If even a single word is too long, truncate it
              chunks.push(word.substring(0, maxLength - 3) + '...');
              currentChunk = '';
            }
          } else {
            currentChunk += word + ' ';
          }
        }
      }
    } else {
      currentChunk += sentence + ' ';
    }
  }

  // Add the last chunk if it's not empty
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
};

// Send a text message via WhatsApp using Twilio
const sendWhatsAppMessage = async (phoneNumber, message) => {
  try {
    if (!twilioClient || !TWILIO_WHATSAPP_NUMBER) {
      console.warn('Twilio WhatsApp not configured, skipping message send');
      return { success: false, error: 'Twilio WhatsApp not configured' };
    }

    const formattedPhone = formatPhoneForWhatsApp(phoneNumber);
    
    // Split message if it exceeds 1000 characters
    const messageChunks = splitMessage(message);
    const results = [];

    for (let i = 0; i < messageChunks.length; i++) {
      const chunk = messageChunks[i];
      
      // Add part indicator if message is split
      const displayMessage = messageChunks.length > 1 
        ? `(Parte ${i + 1}/${messageChunks.length})\n\n${chunk}`
        : chunk;

      const response = await twilioClient.messages.create({
        body: displayMessage,
        from: `whatsapp:${TWILIO_WHATSAPP_NUMBER}`,
        to: `whatsapp:${formattedPhone}`
      });

      results.push({
        chunkIndex: i + 1,
        totalChunks: messageChunks.length,
        messageId: response.sid,
        characterCount: chunk.length
      });

      console.log(`WhatsApp message part ${i + 1}/${messageChunks.length} sent successfully:`, response.sid);
      
      // Add a small delay between messages to avoid rate limiting
      if (i < messageChunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return { 
      success: true, 
      messageId: results[0]?.messageId,
      totalChunks: messageChunks.length,
      chunks: results,
      originalLength: message.length,
      data: results 
    };

  } catch (error) {
    console.error('Twilio WhatsApp message send error:', error.message);
    
    if (error.code === 20003) {
      throw new Error('Twilio authentication failed');
    }
    
    if (error.code === 21211) {
      throw new Error('Invalid phone number format');
    }
    
    if (error.code === 21610) {
      throw new Error('WhatsApp number not verified with Twilio');
    }
    
    throw new Error(`Failed to send WhatsApp message: ${error.message}`);
  }
};

// Send a formatted message via WhatsApp using Twilio (templates not directly supported)
const sendWhatsAppTemplate = async (phoneNumber, templateName, templateParams = []) => {
  try {
    if (!twilioClient || !TWILIO_WHATSAPP_NUMBER) {
      console.warn('Twilio WhatsApp not configured, skipping template send');
      return { success: false, error: 'Twilio WhatsApp not configured' };
    }

    // Since Twilio doesn't support dynamic templates like WhatsApp Business API,
    // we'll create formatted messages based on template names
    let message = '';
    
    switch (templateName) {
      case 'verification_code':
        message = templateParams[0] ? 
          `Seu código de verificação é: ${templateParams[0]}` :
          'Seu código de verificação foi enviado.';
        break;
      case 'welcome_pro':
        message = templateParams[0] ? 
          `Olá ${templateParams[0]}! Bem-vindo ao plano Pro! 🚀` :
          'Bem-vindo ao plano Pro! 🚀';
        break;
      case 'business_plan_update':
        message = templateParams[0] ? 
          `Parabéns! Você completou: ${templateParams[0]} 🎉` :
          'Parabéns! Você fez progresso no seu plano de negócios! 🎉';
        break;
      default:
        message = templateParams.length > 0 ? 
          `Mensagem: ${templateParams.join(' ')}` :
          'Você tem uma nova notificação do BizPlan Coach!';
    }

    return await sendWhatsAppMessage(phoneNumber, message);

  } catch (error) {
    console.error('Twilio WhatsApp template send error:', error.message);
    throw new Error(`Failed to send WhatsApp template: ${error.message}`);
  }
};

// Send welcome message when user subscribes to Pro plan
const sendWelcomeMessage = async (phoneNumber, userName, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `🎉 Bem-vindo ao Plano Pro, ${userName}!\n\nAgora você tem acesso completo ao seu consultor empresarial de IA.\n\n💼 Vamos começar a construir seu plano de negócios?\n\nDigite "começar" para iniciar ou "ajuda" para ver os comandos disponíveis.` :
      `🎉 Welcome to Pro Plan, ${userName}!\n\nYou now have full access to your AI business consultant.\n\n💼 Let's start building your business plan?\n\nType "start" to begin or "help" to see available commands.`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send welcome message:', error);
    throw error;
  }
};

// Send verification code message
const sendVerificationCodeMessage = async (phoneNumber, code, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `🔐 Seu código de verificação do BizPlan Coach é: *${code}*\n\nEste código expira em 10 minutos.\n\nNão compartilhe este código com ninguém.` :
      `🔐 Your BizPlan Coach verification code is: *${code}*\n\nThis code expires in 10 minutes.\n\nDo not share this code with anyone.`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send verification code:', error);
    throw error;
  }
};

// Send business plan update notification
const sendBusinessPlanUpdate = async (phoneNumber, stepName, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `✅ Parabéns! Você completou a etapa "${stepName}" do seu plano de negócios.\n\n🚀 Continue construindo seu sucesso! Qual será o próximo passo?` :
      `✅ Congratulations! You completed the "${stepName}" step of your business plan.\n\n🚀 Keep building your success! What will be your next step?`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send business plan update:', error);
    throw error;
  }
};

// Send payment link for subscription upgrade
const sendPaymentLink = async (phoneNumber, paymentUrl = null, language = 'pt-BR') => {
  try {
    let message = '';
    // Create payment URL with phone number for better tracking
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
    const checkoutUrl = `${baseUrl}/checkout/${phoneNumber}`;
    
    message = language === 'pt-BR' ? 
      `💳 *Upgrade para o Plano Pro*\n\n🚀 Desbloqueie todo o potencial do seu consultor empresarial de IA!\n\n✨ *Benefícios do Plano Pro:*\n• Consultoria ilimitada 24/7\n• Plano de negócios completo\n• Análise de mercado detalhada\n• Estratégias de marketing\n• Suporte prioritário\n\n🔗 *Link de Pagamento:*\n${checkoutUrl}\n\n💡 Clique no link acima para fazer o upgrade agora!` :
      `💳 *Upgrade to Pro Plan*\n\n🚀 Unlock the full potential of your AI business consultant!\n\n✨ *Pro Plan Benefits:*\n• Unlimited 24/7 consultation\n• Complete business plan\n• Detailed market analysis\n• Marketing strategies\n• Priority support\n\n🔗 *Payment Link:*\n${checkoutUrl}\n\n💡 Click the link above to upgrade now!`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send payment link:', error);
    throw error;
  }
};

// Send payment confirmation message
const sendPaymentConfirmation = async (phoneNumber, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `🎉 *Pagamento Confirmado!*\n\n✅ Seu pagamento foi processado com sucesso!\n\n🚀 Agora você tem acesso completo ao seu consultor empresarial de IA via WhatsApp.\n\n💼 Digite "começar" para iniciar seu plano de negócios ou "ajuda" para ver os comandos disponíveis.\n\n✨ Bem-vindo ao Plano Pro!` :
      `🎉 *Payment Confirmed!*\n\n✅ Your payment has been processed successfully!\n\n🚀 You now have full access to your AI business consultant via WhatsApp.\n\n💼 Type "start" to begin your business plan or "help" to see available commands.\n\n✨ Welcome to Pro Plan!`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send payment confirmation:', error);
    throw error;
  }
};

// Send subscription renewal confirmation
const sendSubscriptionRenewal = async (phoneNumber, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `🔄 *Assinatura Renovada!*\n\n✅ Seu pagamento mensal foi processado com sucesso!\n\n🚀 Sua assinatura Pro foi renovada automaticamente.\n\n💼 Continue aproveitando todos os benefícios do seu consultor empresarial de IA!\n\n✨ Obrigado por confiar em nós!` :
      `🔄 *Subscription Renewed!*\n\n✅ Your monthly payment has been processed successfully!\n\n🚀 Your Pro subscription has been automatically renewed.\n\n💼 Keep enjoying all the benefits of your AI business consultant!\n\n✨ Thank you for trusting us!`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send subscription renewal:', error);
    throw error;
  }
};

// Send payment failure notification
const sendPaymentFailureNotification = async (phoneNumber, language = 'pt-BR') => {
  try {
    const message = language === 'pt-BR' ? 
      `⚠️ *Problema com Pagamento*\n\n❌ Houve um problema ao processar seu pagamento mensal.\n\n💳 Verifique se:\n• Seus dados estão corretos\n• Você tem saldo suficiente\n• O cartão não está bloqueado\n\n🔄 Tente novamente ou entre em contato conosco para resolver.\n\n❓ Precisa de ajuda? Digite "suporte".` :
      `⚠️ *Payment Issue*\n\n❌ There was a problem processing your monthly payment.\n\n💳 Please check if:\n• Your information is correct\n• You have sufficient balance\n• The card is not blocked\n\n🔄 Try again or contact us to resolve.\n\n❓ Need help? Type "support".`;

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send payment failure notification:', error);
    throw error;
  }
};

// Send error message to user
const sendErrorMessage = async (phoneNumber, errorType = 'general', customMessage = null, language = 'pt-BR') => {
  try {
    let message = '';
    
    if (customMessage) {
      message = language === 'pt-BR' ? 
        `❌ *Erro no Sistema*\n\n${customMessage}\n\n🔄 Tente novamente em alguns instantes.\n\n❓ Se o problema persistir, digite "suporte" para falar conosco.` :
        `❌ *System Error*\n\n${customMessage}\n\n🔄 Please try again in a few moments.\n\n❓ If the problem persists, type "support" to contact us.`;
    } else {
      // Predefined error messages based on error type
      switch (errorType) {
        case 'payment_failed':
          message = language === 'pt-BR' ? 
            `❌ *Erro no Pagamento*\n\nHouve um problema ao processar seu pagamento.\n\n💡 Verifique se:\n• Seus dados estão corretos\n• Você tem saldo suficiente\n• O cartão não está bloqueado\n\n🔄 Tente novamente ou digite "upgrade" para receber um novo link.\n\n❓ Precisa de ajuda? Digite "suporte".` :
            `❌ *Payment Error*\n\nThere was a problem processing your payment.\n\n💡 Please check:\n• Your information is correct\n• You have sufficient balance\n• The card is not blocked\n\n🔄 Try again or type "upgrade" to receive a new link.\n\n❓ Need help? Type "support".`;
          break;
          
        case 'verification_failed':
          message = language === 'pt-BR' ? 
            `❌ *Erro na Verificação*\n\nO código de verificação está incorreto ou expirou.\n\n🔄 Digite "verificar" para receber um novo código.\n\n❓ Precisa de ajuda? Digite "suporte".` :
            `❌ *Verification Error*\n\nThe verification code is incorrect or expired.\n\n🔄 Type "verify" to receive a new code.\n\n❓ Need help? Type "support".`;
          break;
          
        case 'subscription_expired':
          message = language === 'pt-BR' ? 
            `❌ *Assinatura Expirada*\n\nSua assinatura Pro expirou.\n\n💳 Para continuar usando todos os recursos, faça o upgrade:\n\nDigite "upgrade" para receber o link de pagamento.\n\n❓ Precisa de ajuda? Digite "suporte".` :
            `❌ *Subscription Expired*\n\nYour Pro subscription has expired.\n\n💳 To continue using all features, upgrade:\n\nType "upgrade" to receive the payment link.\n\n❓ Need help? Type "support".`;
          break;
          
        case 'rate_limit':
          message = language === 'pt-BR' ? 
            `⚠️ *Limite de Mensagens*\n\nVocê atingiu o limite de mensagens para hoje.\n\n💡 Para mensagens ilimitadas, faça upgrade para o Plano Pro:\n\nDigite "upgrade" para receber o link de pagamento.\n\n❓ Precisa de ajuda? Digite "suporte".` :
            `⚠️ *Message Limit*\n\nYou've reached today's message limit.\n\n💡 For unlimited messages, upgrade to Pro Plan:\n\nType "upgrade" to receive the payment link.\n\n❓ Need help? Type "support".`;
          break;
          
        case 'maintenance':
          message = language === 'pt-BR' ? 
            `🔧 *Manutenção do Sistema*\n\nEstamos fazendo manutenção para melhorar nossos serviços.\n\n⏰ Volte em alguns minutos.\n\n❓ Precisa de ajuda? Digite "suporte".` :
            `🔧 *System Maintenance*\n\nWe're performing maintenance to improve our services.\n\n⏰ Please come back in a few minutes.\n\n❓ Need help? Type "support".`;
          break;
          
        default:
          message = language === 'pt-BR' ? 
            `❌ *Erro Temporário*\n\nDesculpe, ocorreu um erro inesperado.\n\n🔄 Tente novamente em alguns instantes.` :
            `❌ *Temporary Error*\n\nSorry, an unexpected error occurred.\n\n🔄 Please try again in a few moments.`;
      }
    }

    return await sendWhatsAppMessage(phoneNumber, message);
  } catch (error) {
    console.error('Failed to send error message:', error);
    throw error;
  }
};

// Handle incoming Twilio WhatsApp webhook
const processWebhookMessage = async (webhookData) => {
  try {
    // Twilio webhook data format
    const {
      From,
      To,
      Body,
      MessageSid,
      MessagingServiceSid,
      AccountSid,
      NumSegments,
      ProfileName,
      WaId
    } = webhookData;
    
    if (!From || !Body) {
      return { success: false, error: 'Missing required webhook data' };
    }

    // Extract phone number from WhatsApp format (whatsapp:+1234567890)
    const fromPhone = From.replace('whatsapp:', '');
    const toPhone = To ? To.replace('whatsapp:', '') : '';
    
    console.log('Received Twilio WhatsApp message:', { 
      from: fromPhone, 
      to: toPhone,
      message: Body, 
      messageSid: MessageSid,
      profileName: ProfileName
    });

    return {
      success: true,
      data: {
        from: fromPhone,
        to: toPhone,
        message: Body,
        messageSid: MessageSid,
        profileName: ProfileName,
        waId: WaId,
        timestamp: new Date().toISOString()
      }
    };

  } catch (error) {
    console.error('Process Twilio webhook message error:', error);
    return { success: false, error: error.message };
  }
};

// Verify Twilio webhook signature
const verifyWebhook = (signature, url, params) => {
  if (!twilioClient) {
    console.warn('Twilio not configured, skipping webhook verification');
    return false;
  }

  try {
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    return twilio.validateRequest(authToken, signature, url, params);
  } catch (error) {
    console.error('Twilio webhook verification failed:', error.message);
    return false;
  }
};

module.exports = {
  sendWhatsAppMessage,
  sendWhatsAppTemplate,
  sendWelcomeMessage,
  sendVerificationCodeMessage,
  sendBusinessPlanUpdate,
  sendPaymentLink,
  sendPaymentConfirmation,
  sendSubscriptionRenewal,
  sendPaymentFailureNotification,
  sendErrorMessage,
  processWebhookMessage,
  verifyWebhook
}; 