// Environment configuration
export const config = {
  // API Configuration
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  
  // Application Settings
  appName: import.meta.env.VITE_APP_NAME || 'BizPlan Coach',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // WhatsApp Business Number
  whatsappBusinessNumber: import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || '1234567890',
  
  // Default Language
  defaultLanguage: import.meta.env.VITE_DEFAULT_LANGUAGE || 'pt-BR',
  
  // Environment
  environment: import.meta.env.VITE_NODE_ENV || 'development',
  
  // Development flags
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
} as const;

export default config; 