const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const BusinessPlan = sequelize.define('BusinessPlan', {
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
  // Business Idea Step
  ideaCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'idea_completed'
  },
  ideaData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'idea_data',
    defaultValue: {}
  },
  // Market Research Step
  marketCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'market_completed'
  },
  marketData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'market_data',
    defaultValue: {}
  },
  // Financial Planning Step
  financeCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'finance_completed'
  },
  financeData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'finance_data',
    defaultValue: {}
  },
  // Marketing Strategy Step
  marketingCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'marketing_completed'
  },
  marketingData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'marketing_data',
    defaultValue: {}
  },
  // Human Resources Step
  hrCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'hr_completed'
  },
  hrData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'hr_data',
    defaultValue: {}
  },
  // Legal Structure Step
  legalCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'legal_completed'
  },
  legalData: {
    type: DataTypes.JSONB,
    allowNull: true,
    field: 'legal_data',
    defaultValue: {}
  },
  status: {
    type: DataTypes.ENUM('draft', 'in_progress', 'completed'),
    defaultValue: 'draft'
  }
}, {
  tableName: 'business_plans',
  timestamps: true,
  underscored: true
});

module.exports = BusinessPlan; 