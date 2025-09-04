const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

// Generate secure random secrets
const generateSecret = (length = 64) => {
  return crypto.randomBytes(length).toString('hex');
};

// Create development .env file with secure defaults
const createDevEnv = () => {
  const envPath = path.join(__dirname, '..', '.env');
  
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    console.log('✅ .env file already exists');
    return;
  }

  const jwtSecret = generateSecret(32);
  const jwtRefreshSecret = generateSecret(32);

  const envContent = `# Development Environment Configuration
# Generated automatically by setup-dev-env.js

# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
# Option 1: Use DATABASE_URL (recommended for production)
DATABASE_URL=postgresql://postgres:password@localhost:5432/whatsapp_ai_consultant

# Option 2: Use individual parameters (for local development)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=whatsapp_ai_consultant
DB_USER=postgres
DB_PASSWORD=password

# CORS Configuration
CORS_ORIGIN=http://localhost:5173

# Logging Configuration
LOG_LEVEL=info

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Stripe Configuration
# Get your keys from https://dashboard.stripe.com/apikeys
# For testing, use your test keys (they start with 'sk_test_')
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret_here

# Twilio WhatsApp Configuration (RECOMMENDED)
# Get these from https://console.twilio.com/
TWILIO_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_WHATSAPP_NUMBER=+14155238886

# JWT Configuration (automatically generated secure secrets)
JWT_SECRET=${jwtSecret}
JWT_REFRESH_SECRET=${jwtRefreshSecret}

# Frontend URL (for Stripe redirects)
FRONTEND_URL=http://localhost:5173

# Legacy WhatsApp Business API Configuration (not in use)
# WHATSAPP_API_URL=https://graph.facebook.com/v17.0
# WHATSAPP_PHONE_ID=your_whatsapp_phone_id_here
# WHATSAPP_TOKEN=your_whatsapp_access_token_here
`;

  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file with secure random secrets');
    console.log('📝 Please update the following in your .env file:');
    console.log('   - STRIPE_SECRET_KEY (get from https://dashboard.stripe.com/apikeys)');
    console.log('   - TWILIO_SID and TWILIO_AUTH_TOKEN (get from https://console.twilio.com/)');
    console.log('   - OPENAI_API_KEY (get from https://platform.openai.com/api-keys)');
    console.log('   - Database credentials if different from defaults');
  } catch (error) {
    console.error('❌ Failed to create .env file:', error.message);
  }
};

if (require.main === module) {
  createDevEnv();
}

module.exports = { createDevEnv, generateSecret }; 