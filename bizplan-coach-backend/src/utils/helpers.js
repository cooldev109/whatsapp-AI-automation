const crypto = require('crypto');

// Generate a 6-digit verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Validate phone number format (basic validation)
const validatePhoneNumber = (phoneNumber) => {
  if (!phoneNumber || typeof phoneNumber !== 'string') {
    return false;
  }

  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Check if it's a valid length (8-15 digits)
  if (cleaned.length < 8 || cleaned.length > 15) {
    return false;
  }

  // For Brazilian numbers, check specific patterns
  if (phoneNumber.includes('+55') || phoneNumber.startsWith('55')) {
    // Brazilian numbers should have 10-11 digits after country code
    const brazilianNumber = cleaned.startsWith('55') ? cleaned.slice(2) : cleaned;
    return brazilianNumber.length >= 10 && brazilianNumber.length <= 11;
  }

  // For other international numbers, basic length check
  return true;
};

// Format phone number for WhatsApp (remove non-digits, ensure country code)
const formatPhoneForWhatsApp = (phoneNumber) => {
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // // If it's a Brazilian number without country code, add +55
  // if (cleaned.length === 10 || cleaned.length === 11) {
  //   return `+55${cleaned}`;
  // }
  
  // // If it already has country code but no +
  // if (cleaned.startsWith('55') && (cleaned.length === 12 || cleaned.length === 13)) {
  //   return `+${cleaned}`;
  // }
  
  // If it already has + and country code, return as is
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // For other cases, assume it needs a + prefix
  return `+${cleaned}`;
};

// Generate secure random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Hash password (if needed for future features)
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
};

// Verify password
const verifyPassword = (password, hashedPassword) => {
  const [salt, hash] = hashedPassword.split(':');
  const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
};

// Sanitize user input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .slice(0, 1000); // Limit length
};

// Format currency for display (Brazilian Real)
const formatCurrency = (amount, currency = 'BRL') => {
  if (currency === 'BRL') {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount / 100); // Convert from cents
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount / 100);
};

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Check if string contains only valid characters for names
const validateName = (name) => {
  if (!name || typeof name !== 'string') return false;
  
  const nameRegex = /^[a-zA-ZÀ-ÿ\s]{2,50}$/;
  return nameRegex.test(name.trim());
};

// Generate slug from text
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim('-'); // Remove leading/trailing hyphens
};

module.exports = {
  generateVerificationCode,
  validatePhoneNumber,
  formatPhoneForWhatsApp,
  generateRandomString,
  hashPassword,
  verifyPassword,
  sanitizeInput,
  formatCurrency,
  validateEmail,
  validateName,
  generateSlug
}; 