const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { sendWhatsAppMessage } = require('../services/whatsappService');
const { generateVerificationCode, validatePhoneNumber, formatPhoneForWhatsApp } = require('../utils/helpers');

// Generate JWT token
const generateToken = (userId, phoneNumber) => {
  return jwt.sign(
    { userId, phoneNumber },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Generate refresh token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
    { expiresIn: '30d' }
  );
};

// Send verification code to phone number
const sendVerificationCode = async (req, res) => {
  try {
    const { phoneNumber, language = 'pt-BR' } = req.body;

    // Validate phone number
    if (!phoneNumber || !validatePhoneNumber(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: language === 'pt-BR' ? 
          'Número de telefone inválido' : 
          'Invalid phone number'
      });
    }

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    const formattedPhoneNumber = formatPhoneForWhatsApp(phoneNumber);

    // Find or create user
    let user = await User.findOne({ where: { phoneNumber: formattedPhoneNumber } });
    if (!user) {
      user = await User.create({
        phoneNumber: formattedPhoneNumber,
        language,
        subscriptionStatus: 'free'
      });
      await user.save();
    }

    // Update verification code and expiry
    await user.update({
      verificationCode,
      verificationCodeExpiry: expiresAt,
      language // Update language preference
    });

    // Send WhatsApp message with verification code
    const message = language === 'pt-BR' ? 
      `🔐 Seu código de verificação do BizPlan Coach é: *${verificationCode}*\n\nEste código expira em 10 minutos.\n\nNão compartilhe este código com ninguém.` :
      `🔐 Your BizPlan Coach verification code is: *${verificationCode}*\n\nThis code expires in 10 minutes.\n\nDo not share this code with anyone.`;
    console.log(user);
    
    try {
      await sendWhatsAppMessage(formattedPhoneNumber, message);
    } catch (whatsappError) {
      console.error('WhatsApp message failed:', whatsappError);
      // Continue even if WhatsApp fails - for demo purposes
    }

    res.json({
      success: true,
      message: language === 'pt-BR' ? 
        'Código de verificação enviado via WhatsApp' : 
        'Verification code sent via WhatsApp',
      data: {
        phoneNumber: formattedPhoneNumber,
        expiresIn: 600 // 10 minutes in seconds
      }
    });

  } catch (error) {
    console.error('Send verification code error:', error);
    const language = req.body.language || 'pt-BR';
    res.status(500).json({
      success: false,
      message: language === 'pt-BR' ? 
        'Erro interno do servidor' : 
        'Internal server error'
    });
  }
};

// Verify phone number with code
const verifyCode = async (req, res) => {
  try {
    const { phoneNumber, verificationCode, language = 'pt-BR' } = req.body;

    if (!phoneNumber || !verificationCode) {
      return res.status(400).json({
        success: false,
        message: language === 'pt-BR' ? 
          'Número de telefone e código são obrigatórios' : 
          'Phone number and verification code are required'
      });
    }
    const formattedPhoneNumber = formatPhoneForWhatsApp(phoneNumber);
    // Find user
    const user = await User.findOne({ where: { phoneNumber: formattedPhoneNumber } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: language === 'pt-BR' ? 
          'Usuário não encontrado' : 
          'User not found'
      });
    }

    // Check verification code and expiry
    if (user.verificationCode !== verificationCode) {
      return res.status(400).json({
        success: false,
        message: language === 'pt-BR' ? 
          'Código de verificação inválido' : 
          'Invalid verification code'
      });
    }

    if (new Date() > user.verificationCodeExpiry) {
      return res.status(400).json({
        success: false,
        message: language === 'pt-BR' ? 
          'Código de verificação expirado' : 
          'Verification code expired'
      });
    }

    // Clear verification code and mark as verified
    await user.update({
      verificationCode: null,
      verificationCodeExpiry: null,
      isVerified: true,
      lastLoginAt: new Date(),
      language
    });

    // Generate tokens
    const token = generateToken(user.id, user.phoneNumber);
    const refreshToken = generateRefreshToken(user.id);

    // Save refresh token
    await user.update({ refreshToken });

    res.json({
      success: true,
      message: language === 'pt-BR' ? 
        'Login realizado com sucesso' : 
        'Login successful',
      data: {
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          role: user.role,
          subscriptionStatus: user.subscriptionStatus,
          language: user.language,
          createdAt: user.createdAt
        },
        token,
        refreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      }
    });

  } catch (error) {
    console.error('Verify code error:', error);
    const language = req.body.language || 'pt-BR';
    res.status(500).json({
      success: false,
      message: language === 'pt-BR' ? 
        'Erro interno do servidor' : 
        'Internal server error'
    });
  }
};

// Get current authenticated user
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: { exclude: ['verificationCode', 'verificationCodeExpiry', 'refreshToken'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          name: user.name,
          role: user.role,
          subscriptionStatus: user.subscriptionStatus,
          language: user.language,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt
        }
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Refresh authentication token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret');
    const user = await User.findByPk(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new tokens
    const newToken = generateToken(user.id, user.phoneNumber);
    const newRefreshToken = generateRefreshToken(user.id);

    // Update refresh token
    await user.update({ refreshToken: newRefreshToken });

    res.json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
      }
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId);
    if (user) {
      await user.update({ refreshToken: null });
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  sendVerificationCode,
  verifyCode,
  getCurrentUser,
  refreshToken,
  logout,
  generateToken,
  generateRefreshToken
}; 