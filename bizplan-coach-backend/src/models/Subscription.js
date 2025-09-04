const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Subscription = sequelize.define('Subscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  planType: {
    type: DataTypes.ENUM('free', 'pro'),
    allowNull: false,
    field: 'plan_type'
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'expired', 'past_due'),
    defaultValue: 'active'
  },
  stripeCustomerId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'stripe_customer_id'
  },
  stripeSubscriptionId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    field: 'stripe_subscription_id'
  },
  stripePriceId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'stripe_price_id'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'start_date'
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'end_date'
  },
  nextBillingDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'next_billing_date'
  },
  amount: {
    type: DataTypes.INTEGER, // Amount in cents
    allowNull: true
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'BRL'
  },
  metadata: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {}
  }
}, {
  tableName: 'subscriptions',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['stripe_subscription_id']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = Subscription; 