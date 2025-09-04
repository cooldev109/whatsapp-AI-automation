const { User, Subscription } = require('../models');
const { generateToken, generateRefreshToken } = require('./authController');

// Initialize Stripe with proper error handling
let stripe = null;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  } else {
    console.warn('⚠️  STRIPE_SECRET_KEY not found in environment variables. Stripe functionality will be disabled.');
  }
} catch (error) {
  console.error('Failed to initialize Stripe:', error.message);
}

// Available subscription plans
const SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    name: 'Free Plan',
    price: 0,
    currency: 'BRL',
    features: [
      'Basic business plan template',
      'Email support only',
      'No WhatsApp access'
    ],
    limitations: ['No WhatsApp AI consultant']
  },
  pro: {
    id: 'pro',
    name: 'Pro Plan',
    price: 10000, // R$ 100.00 in cents
    currency: 'BRL',
    stripeProductId: process.env.STRIPE_PRO_PRODUCT_ID,
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID,
    features: [
      'Complete business plan builder',
      'Unlimited AI consultant via WhatsApp',
      'Market analysis & research',
      'Financial planning tools',
      'Marketing strategy guidance',
      'Priority support',
      'Progress tracking dashboard'
    ]
  }
};

// Get available subscription plans
const getSubscriptionPlans = async (req, res) => {
  try {
    const language = req.query.language || 'pt-BR';
    
    // Translate plan data based on language
    const translatedPlans = Object.values(SUBSCRIPTION_PLANS).map(plan => {
      if (language === 'pt-BR') {
        return {
          ...plan,
          name: plan.id === 'free' ? 'Plano Gratuito' : 'Plano Pro',
          features: plan.id === 'free' ? [
            'Modelo básico de plano de negócios',
            'Suporte apenas por email',
            'Sem acesso ao WhatsApp'
          ] : [
            'Construtor completo de plano de negócios',
            'Consultor de IA ilimitado via WhatsApp',
            'Análise e pesquisa de mercado',
            'Ferramentas de planejamento financeiro',
            'Orientação de estratégia de marketing',
            'Suporte prioritário',
            'Painel de acompanhamento de progresso'
          ],
          limitations: plan.limitations ? ['Sem consultor de IA via WhatsApp'] : undefined
        };
      }
      return plan;
    });

    res.json({
      success: true,
      data: {
        plans: translatedPlans,
        currency: 'BRL'
      }
    });

  } catch (error) {
    console.error('Get subscription plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Create subscription (checkout)
const createSubscription = async (req, res) => {
  try {
    const { planType, phoneNumber, language = 'pt-BR' } = req.body;
    let userId = req.user?.userId;

    // Validate plan type
    if (!SUBSCRIPTION_PLANS[planType]) {
      return res.status(400).json({
        success: false,
        message: language === 'pt-BR' ? 'Tipo de plano inválido' : 'Invalid plan type'
      });
    }

    // Handle free plan
    if (planType === 'free') {
      // Find or create user if phone number provided
      if (phoneNumber && !userId) {
        let user = await User.findOne({ where: { phoneNumber } });
        if (!user) {
          user = await User.create({
            phoneNumber,
            language,
            subscriptionStatus: 'free'
          });
        }
        userId = user.id;
      }

      if (userId) {
        // Create or update subscription
        const [subscription, created] = await Subscription.findOrCreate({
          where: { userId },
          defaults: {
            planType: 'free',
            status: 'active',
            startDate: new Date()
          }
        });

        if (!created) {
          await subscription.update({
            planType: 'free',
            status: 'active'
          });
        }

        await User.update(
          { subscriptionStatus: 'free' },
          { where: { id: userId } }
        );
      }

      return res.json({
        success: true,
        message: language === 'pt-BR' ? 
          'Plano gratuito ativado com sucesso' : 
          'Free plan activated successfully',
        data: {
          planType: 'free',
          redirectUrl: '/dashboard'
        }
      });
    }

    // Handle pro plan with Stripe
    if (planType === 'pro') {
      // Check if Stripe is available
      if (!stripe) {
        return res.status(500).json({
          success: false,
          message: language === 'pt-BR' ? 
            'Serviço de pagamento temporariamente indisponível. Tente novamente mais tarde.' :
            'Payment service temporarily unavailable. Please try again later.'
        });
      }

      const plan = SUBSCRIPTION_PLANS.pro;

      if (!plan.stripePriceId) {
        return res.status(500).json({
          success: false,
          message: 'Stripe configuration error'
        });
      }

      try {
        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
          // payment_method_types: ['card'],
          // automatic_payment_methods: { enabled: true },
          line_items: [{
            price: plan.stripePriceId,
            quantity: 1,
          }],
          mode: 'subscription',
          success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: phoneNumber ? `${process.env.FRONTEND_URL}/checkout/${phoneNumber}` : `${process.env.FRONTEND_URL}/checkout`,
          metadata: {
            userId: userId || '',
            phoneNumber: phoneNumber || '',
            language,
            planType
          },
          locale: language === 'pt-BR' ? 'pt-BR' : 'en',
          // currency: 'brl'
        });

        res.json({
          success: true,
          data: {
            checkoutUrl: session.url,
            sessionId: session.id
          }
        });

      } catch (stripeError) {
        console.error('Stripe checkout error:', stripeError);
        res.status(500).json({
          success: false,
          message: language === 'pt-BR' ? 
            'Erro ao processar pagamento' : 
            'Payment processing error'
        });
      }
    }

  } catch (error) {
    console.error('Create subscription error:', error);
    const language = req.body.language || 'pt-BR';
    res.status(500).json({
      success: false,
      message: language === 'pt-BR' ? 
        'Erro interno do servidor' : 
        'Internal server error'
    });
  }
};

// Get user subscription status
const getSubscriptionStatus = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findByPk(userId, {
      include: [{
        model: Subscription,
        as: 'subscription'
      }]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let subscriptionData = {
      planType: user.subscriptionStatus || 'free',
      status: 'active',
      features: SUBSCRIPTION_PLANS[user.subscriptionStatus || 'free'].features
    };

    if (user.subscription) {
      subscriptionData = {
        ...subscriptionData,
        id: user.subscription.id,
        status: user.subscription.status,
        startDate: user.subscription.startDate,
        endDate: user.subscription.endDate,
        stripeSubscriptionId: user.subscription.stripeSubscriptionId
      };
    }

    const token = generateToken(user.id, user.phoneNumber);
    const refreshToken = generateRefreshToken(user.id);
    
    res.json({
      success: true,
      data: subscriptionData,
      token: token,
      refreshToken: refreshToken
    });

  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Upgrade subscription
const upgradeSubscription = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { newPlanType } = req.body;

    if (!SUBSCRIPTION_PLANS[newPlanType]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan type'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Handle upgrade logic based on current and new plan
    if (newPlanType === 'pro' && user.subscriptionStatus !== 'pro') {
      // Create Stripe checkout for upgrade
      const plan = SUBSCRIPTION_PLANS.pro;
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price: plan.stripePriceId,
          quantity: 1,
        }],
        mode: 'subscription',
        success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/dashboard`,
        metadata: {
          userId: userId.toString(),
          phoneNumber: user.phoneNumber,
          language: user.language,
          planType: newPlanType,
          isUpgrade: 'true'
        }
      });

      res.json({
        success: true,
        data: {
          checkoutUrl: session.url,
          sessionId: session.id
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid upgrade request'
      });
    }

  } catch (error) {
    console.error('Upgrade subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Cancel subscription
const cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.userId;

    const subscription = await Subscription.findOne({ where: { userId } });
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    // Cancel Stripe subscription if exists
    if (subscription.stripeSubscriptionId) {
      try {
        await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
      } catch (stripeError) {
        console.error('Stripe cancellation error:', stripeError);
        // Continue with local cancellation even if Stripe fails
      }
    }

    // Update local subscription
    await subscription.update({
      status: 'cancelled',
      endDate: new Date()
    });

    // Downgrade user to free
    await User.update(
      { subscriptionStatus: 'free' },
      { where: { id: userId } }
    );

    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: {
        status: 'cancelled',
        endDate: subscription.endDate
      }
    });

  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createSubscription,
  getSubscriptionStatus,
  cancelSubscription,
  upgradeSubscription,
  getSubscriptionPlans
}; 