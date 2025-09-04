const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'phone_number',
    validate: {
      is: /^\+?[\d\s\-\(\)]+$/
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'pt-BR',
    validate: {
      isIn: [['pt-BR', 'en']]
    }
  },
  subscriptionStatus: {
    type: DataTypes.ENUM('free', 'pro'),
    defaultValue: 'free',
    field: 'subscription_status'
  },
  verificationCode: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'verification_code'
  },
  verificationCodeExpiry: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'verification_code_expiry'
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_verified'
  },
  refreshToken: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'refresh_token'
  },
  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_login_at'
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user',
    allowNull: false
  },
  // Legacy field mapping
  phone: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.phoneNumber;
    },
    set(value) {
      this.phoneNumber = value;
    }
  },
  status: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.subscriptionStatus === 'pro' ? 'paid' : 'free';
    },
    set(value) {
      this.subscriptionStatus = value === 'paid' ? 'pro' : 'free';
    }
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true
});

module.exports = User; 