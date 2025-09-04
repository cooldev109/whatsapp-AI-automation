const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { User, Subscription } = require('../models');
const whatsappService = require('../services/whatsappService');

// Handle successful checkout session completion
const handleCheckoutSessionCompleted = async (session) => {
  try {
    const { phoneNumber, planType, language } = session.metadata;
    
    if (!phoneNumber) {
      console.error('No phone number in session metadata:', session.id);
      return;
    }

    console.log(`Processing checkout completion for user ${phoneNumber}, plan: ${planType}`);

    // Find user by phone number
    const user = await User.findOne({ where: { phoneNumber } });
    if (!user) {
      console.error(`User not found for phone number: ${phoneNumber}`);
      return;
    }

    // Determine if this is a subscription or one-time payment
    const isSubscription = session.mode === 'subscription';
    const stripeSubscriptionId = isSubscription ? session.subscription : null;
    const stripeCustomerId = session.customer;

    // Calculate amount and currency
    const amount = session.amount_total; // Total amount in cents
    const currency = session.currency?.toUpperCase() || 'BRL';

    // Create or update subscription record
    let subscription;
    if (isSubscription && stripeSubscriptionId) {
      // For subscriptions, try to find existing or create new
      [subscription] = await Subscription.findOrCreate({
        where: { stripeSubscriptionId },
        defaults: {
          userId: user.id,
          planType: planType || 'pro',
          status: 'active',
          stripeCustomerId,
          stripeSubscriptionId,
          stripePriceId: session.line_items?.data?.[0]?.price?.id,
          startDate: new Date(),
          nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          amount,
          currency,
          metadata: {
            sessionId: session.id,
            checkoutSession: session,
            language: language || 'pt-BR'
          }
        }
      });

      if (!subscription.isNewRecord) {
        // Update existing subscription
        await subscription.update({
          status: 'active',
          stripeCustomerId,
          stripePriceId: session.line_items?.data?.[0]?.price?.id,
          amount,
          currency,
          metadata: {
            ...subscription.metadata,
            sessionId: session.id,
            checkoutSession: session,
            language: language || 'pt-BR'
          }
        });
      }
    } else {
      // For one-time payments, create a subscription record
      subscription = await Subscription.create({
        userId: user.id,
        planType: planType || 'pro',
        status: 'active',
        stripeCustomerId,
        stripePriceId: session.line_items?.data?.[0]?.price?.id,
        startDate: new Date(),
        amount,
        currency,
        metadata: {
          sessionId: session.id,
          checkoutSession: session,
          language: language || 'pt-BR',
          paymentType: 'one-time'
        }
      });
    }

    // Update user subscription status
    await user.update({ subscriptionStatus: 'pro' });

    console.log(`Subscription saved for user ${phoneNumber}:`, {
      subscriptionId: subscription.id,
      planType: subscription.planType,
      status: subscription.status,
      amount: subscription.amount,
      currency: subscription.currency
    });

    // Send confirmation message via WhatsApp
    try {
      await whatsappService.sendPaymentConfirmation(phoneNumber);
      console.log(`Payment confirmation sent to ${phoneNumber}`);
    } catch (whatsappError) {
      console.error('Failed to send payment confirmation:', whatsappError);
    }
    
  } catch (error) {
    console.error('Error handling checkout session completed:', error);
    throw error;
  }
};

// Handle subscription created event
const handleSubscriptionCreated = async (subscription) => {
  try {
    console.log('Subscription created:', subscription.id);
    
    // Get customer details to find phone number
    const customer = await stripe.customers.retrieve(subscription.customer);
    const phoneNumber = customer.metadata?.phoneNumber;
    
    if (phoneNumber) {
      // Find user by phone number
      const user = await User.findOne({ where: { phoneNumber } });
      if (user) {
        // Create or update subscription record
        const [subscriptionRecord] = await Subscription.findOrCreate({
          where: { stripeSubscriptionId: subscription.id },
          defaults: {
            userId: user.id,
            planType: 'pro',
            status: subscription.status,
            stripeCustomerId: subscription.customer,
            stripeSubscriptionId: subscription.id,
            stripePriceId: subscription.items.data[0]?.price?.id,
            startDate: new Date(subscription.current_period_start * 1000),
            nextBillingDate: new Date(subscription.current_period_end * 1000),
            amount: subscription.items.data[0]?.price?.unit_amount,
            currency: subscription.currency?.toUpperCase() || 'BRL',
            metadata: {
              stripeSubscription: subscription,
              createdAt: new Date().toISOString()
            }
          }
        });

        if (!subscriptionRecord.isNewRecord) {
          await subscriptionRecord.update({
            status: subscription.status,
            stripeCustomerId: subscription.customer,
            stripePriceId: subscription.items.data[0]?.price?.id,
            startDate: new Date(subscription.current_period_start * 1000),
            nextBillingDate: new Date(subscription.current_period_end * 1000),
            amount: subscription.items.data[0]?.price?.unit_amount,
            metadata: {
              ...subscriptionRecord.metadata,
              stripeSubscription: subscription,
              updatedAt: new Date().toISOString()
            }
          });
        }

        // Update user subscription status
        await user.update({ subscriptionStatus: 'pro' });
        
        console.log(`Subscription ${subscription.id} saved for user ${phoneNumber}`);
      }
    } else {
      console.warn(`No phone number found for customer ${subscription.customer}`);
    }
  } catch (error) {
    console.error('Error handling subscription created:', error);
  }
};

// Handle subscription updated event
const handleSubscriptionUpdated = async (subscription) => {
  try {
    console.log('Subscription updated:', subscription.id);
    
    // Find subscription by Stripe ID
    const subscriptionRecord = await Subscription.findOne({
      where: { stripeSubscriptionId: subscription.id }
    });
    
    if (subscriptionRecord) {
      await subscriptionRecord.update({
        status: subscription.status,
        stripeCustomerId: subscription.customer,
        stripePriceId: subscription.items.data[0]?.price?.id,
        startDate: new Date(subscription.current_period_start * 1000),
        nextBillingDate: new Date(subscription.current_period_end * 1000),
        amount: subscription.items.data[0]?.price?.unit_amount,
        metadata: {
          ...subscriptionRecord.metadata,
          stripeSubscription: subscription,
          updatedAt: new Date().toISOString()
        }
      });
      
      console.log(`Subscription ${subscription.id} updated in database`);
    }
  } catch (error) {
    console.error('Error handling subscription updated:', error);
  }
};

// Handle subscription deleted/cancelled event
const handleSubscriptionDeleted = async (subscription) => {
  try {
    console.log('Subscription cancelled:', subscription.id);
    
    // Find subscription by Stripe ID
    const subscriptionRecord = await Subscription.findOne({
      where: { stripeSubscriptionId: subscription.id }
    });
    
    if (subscriptionRecord) {
      await subscriptionRecord.update({
        status: 'cancelled',
        endDate: new Date()
      });
      
      // Downgrade user to free
      await User.update(
        { subscriptionStatus: 'free' },
        { where: { id: subscriptionRecord.userId } }
      );
      
      console.log(`Subscription ${subscription.id} cancelled in database`);
    }
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
  }
};

// Handle successful invoice payment
const handleInvoicePaymentSucceeded = async (invoice) => {
  try {
    console.log('Invoice payment succeeded:', invoice.id);
    
    if (invoice.subscription) {
      // Get subscription details
      const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
      const customer = await stripe.customers.retrieve(subscription.customer);
      const phoneNumber = customer.metadata?.phoneNumber;
      
      if (phoneNumber) {
        // Find subscription record
        const subscriptionRecord = await Subscription.findOne({
          where: { stripeSubscriptionId: invoice.subscription }
        });
        
        if (subscriptionRecord) {
          // Update next billing date
          await subscriptionRecord.update({
            nextBillingDate: new Date(subscription.current_period_end * 1000),
            metadata: {
              ...subscriptionRecord.metadata,
              lastPayment: {
                invoiceId: invoice.id,
                amount: invoice.amount_paid,
                currency: invoice.currency,
                paidAt: new Date().toISOString()
              }
            }
          });
          
          console.log(`Subscription ${invoice.subscription} payment recorded for user ${phoneNumber}`);
          
          // Send renewal confirmation via WhatsApp
          try {
            await whatsappService.sendSubscriptionRenewal(phoneNumber);
            console.log(`Renewal confirmation sent to ${phoneNumber}`);
          } catch (whatsappError) {
            console.error('Failed to send renewal confirmation:', whatsappError);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error handling invoice payment succeeded:', error);
  }
};

// Handle failed invoice payment
const handleInvoicePaymentFailed = async (invoice) => {
  try {
    console.log('Invoice payment failed:', invoice.id);
    
    if (invoice.subscription) {
      // Get customer details to find phone number
      const customer = await stripe.customers.retrieve(invoice.customer);
      const phoneNumber = customer.metadata?.phoneNumber;
      
      // Find subscription record
      const subscriptionRecord = await Subscription.findOne({
        where: { stripeSubscriptionId: invoice.subscription }
      });
      
      if (subscriptionRecord) {
        await subscriptionRecord.update({
          status: 'past_due',
          metadata: {
            ...subscriptionRecord.metadata,
            lastPaymentFailure: {
              invoiceId: invoice.id,
              amount: invoice.amount_due,
              currency: invoice.currency,
              failedAt: new Date().toISOString(),
              reason: invoice.last_payment_error?.message || 'Payment failed'
            }
          }
        });
        
        console.log(`Subscription ${invoice.subscription} marked as past due`);
        
        // Send payment failure notification via WhatsApp
        if (phoneNumber) {
          try {
            await whatsappService.sendPaymentFailureNotification(phoneNumber);
            console.log(`Payment failure notification sent to ${phoneNumber}`);
          } catch (whatsappError) {
            console.error('Failed to send payment failure notification:', whatsappError);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error handling invoice payment failed:', error);
  }
};

// Handle Stripe webhook events
const handleWebhook = async (req, res) => {
  console.log('Stripe webhook received:', {
    method: req.method,
    url: req.url,
    headers: req.headers,
    bodyType: typeof req.body,
    bodyLength: req.body ? req.body.length : 'undefined'
  });
  
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;
      
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;
      
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
      
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;
      
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      
      case 'payment_intent.succeeded':
        console.log('Payment succeeded:', event.data.object.id);
        break;
      
      case 'payment_intent.payment_failed':
        console.log('Payment failed:', event.data.object.id);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).send('Webhook handler failed');
  }
};

module.exports = {
  handleWebhook
}; 