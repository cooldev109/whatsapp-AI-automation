const { sequelize } = require('../config/database');

// Import models
const User = require('./User');
const Message = require('./Message');
const Subscription = require('./Subscription');
const BusinessPlan = require('./BusinessPlan');

// Define associations
User.hasMany(Message, { foreignKey: 'userId', as: 'messages' });
Message.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Subscription, { foreignKey: 'userId', as: 'subscription' });
Subscription.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(BusinessPlan, { foreignKey: 'userId', as: 'businessPlan' });
BusinessPlan.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Export models
module.exports = {
  sequelize,
  User,
  Message,
  Subscription,
  BusinessPlan
}; 