import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getLanguageForAPI } from '@/utils/languageUtils';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add language header
    const language = getLanguageForAPI();
    config.headers['Accept-Language'] = language;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 errors for non-auth endpoints to prevent infinite loops
    // Also check if we're already on the login page to prevent redirect loops
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/') && window.location.pathname !== '/login') {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await api.post('/auth/refresh', { refreshToken });
          const { token, refreshToken: newRefreshToken } = response.data.data;
          
          localStorage.setItem('authToken', token);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, logout user
          localStorage.removeItem('authToken');
          localStorage.removeItem('refreshToken');
          // Use window.location.href for API service since we're not in a React component context
          window.location.href = '/login';
        }
      } else {
        // No refresh token, redirect to login
        // Use window.location.href for API service since we're not in a React component context
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// API Response Types
interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

interface User {
  id: string;
  phoneNumber: string;
  name?: string;
  subscriptionStatus: 'free' | 'pro';
  language: string;
  role?: 'user' | 'admin';
  createdAt: string;
}

interface BusinessPlanStep {
  id: string;
  name: string;
  completed: boolean;
  icon: string;
}

interface BusinessPlan {
  id: string;
  userId: string;
  status: 'draft' | 'in_progress' | 'completed';
  ideaCompleted: boolean;
  ideaData: any;
  marketCompleted: boolean;
  marketData: any;
  financeCompleted: boolean;
  financeData: any;
  marketingCompleted: boolean;
  marketingData: any;
  hrCompleted: boolean;
  hrData: any;
  legalCompleted: boolean;
  legalData: any;
  createdAt: string;
  updatedAt: string;
}

interface BusinessPlanProgress {
  status: 'draft' | 'in_progress' | 'completed';
  progress: number;
  steps: {
    idea: boolean;
    market: boolean;
    finance: boolean;
    marketing: boolean;
    hr: boolean;
    legal: boolean;
  };
  businessPlan?: BusinessPlan;
}

interface BusinessPlanStepData {
  ideaData?: {
    businessIdea?: string;
    industry?: string;
    targetMarket?: string;
    uniqueValueProposition?: string;
  };
  marketData?: {
    industry?: string;
    targetMarketSize?: string;
    competitors?: string;
    marketTrends?: string;
    customerSegments?: string;
  };
  financeData?: {
    startupCosts?: string;
    revenueModel?: string;
    pricingStrategy?: string;
    expectedRevenue?: string;
    operatingCosts?: string;
  };
  marketingData?: {
    productService?: string;
    targetAudience?: string;
    brandPositioning?: string;
    marketingBudget?: string;
    channels?: string;
  };
  hrData?: {
    businessType?: string;
    teamSize?: string;
    keyRoles?: string;
    skillsRequired?: string;
    budget?: string;
  };
  legalData?: {
    businessType?: string;
    industry?: string;
    location?: string;
    businessStructure?: string;
    operations?: string;
  };
}

interface Message {
  id: number;
  timestamp: string;
  preview: string;
  type: 'ai' | 'user';
}

interface DashboardData {
  user: User;
  businessPlan: BusinessPlan;
  recentMessages: Message[];
  stats: {
    totalMessages: number;
    weeklyMessages: number;
    daysActive: number;
    planCompletion: number;
  };
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  features: string[];
  limitations?: string[];
}

interface RealTimeUpdate {
  step: string;
  data: any;
  progress: BusinessPlanProgress;
  source: string;
}

// Admin Types
interface AdminUser {
  id: string;
  phoneNumber: string;
  name?: string;
  subscriptionStatus: 'free' | 'pro';
  language: string;
  role?: 'user' | 'admin';
  createdAt: string;
  lastActiveAt?: string;
  totalMessages: number;
  businessPlanStatus?: 'draft' | 'in_progress' | 'completed';
  planCompletionPercentage?: number;
}

interface ChatMessage {
  id: string;
  userId: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: string;
  metadata?: {
    source?: string;
    context?: string;
  };
}

interface ChatHistory {
  userId: string;
  userPhone: string;
  messages: ChatMessage[];
  totalMessages: number;
  dateRange: {
    start: string;
    end: string;
  };
}

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  proUsers: number;
  freeUsers: number;
  totalMessages: number;
  averageMessagesPerUser: number;
  usersWithBusinessPlans: number;
  completedBusinessPlans: number;
}

// Auth API
export const authAPI = {
  sendVerificationCode: async (phoneNumber: string, language: string = 'pt-BR'): Promise<ApiResponse> => {
    const response = await api.post('/auth/send-code', { phoneNumber, language });
    return response.data;
  },

  verifyCode: async (phoneNumber: string, verificationCode: string, language: string = 'pt-BR'): Promise<ApiResponse<{ user: User; token: string; refreshToken: string }>> => {
    const response = await api.post('/auth/verify-code', { phoneNumber, verificationCode, language });
    return response.data;
  },

  getCurrentUser: async (): Promise<ApiResponse<{ user: User }>> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
};

// Business Plan API - Comprehensive integration
export const businessPlanAPI = {
  // Create a new business plan
  createBusinessPlan: async (): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.post('/business-plan');
    return response.data;
  },

  // Get user's business plan
  getBusinessPlan: async (): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.get('/business-plan');
    return response.data;
  },

  // Get business plan progress
  getBusinessPlanProgress: async (): Promise<ApiResponse<BusinessPlanProgress>> => {
    const response = await api.get('/business-plan/progress');
    return response.data;
  },

  // Update business plan step - Idea
  updateIdeaStep: async (ideaData: BusinessPlanStepData['ideaData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/idea', { ideaData });
    return response.data;
  },

  // Update business plan step - Market Research
  updateMarketStep: async (marketData: BusinessPlanStepData['marketData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/market', { marketData });
    return response.data;
  },

  // Update business plan step - Financial Planning
  updateFinanceStep: async (financeData: BusinessPlanStepData['financeData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/finance', { financeData });
    return response.data;
  },

  // Update business plan step - Marketing Strategy
  updateMarketingStep: async (marketingData: BusinessPlanStepData['marketingData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/marketing', { marketingData });
    return response.data;
  },

  // Update business plan step - Human Resources
  updateHRStep: async (hrData: BusinessPlanStepData['hrData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/hr', { hrData });
    return response.data;
  },

  // Update business plan step - Legal Structure
  updateLegalStep: async (legalData: BusinessPlanStepData['legalData']): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.put('/business-plan/legal', { legalData });
    return response.data;
  },

  // Generate complete business plan document
  generateCompletePlan: async (): Promise<ApiResponse<{ completePlan: any }>> => {
    const response = await api.post('/business-plan/generate');
    return response.data;
  },

  // Delete business plan
  deleteBusinessPlan: async (): Promise<ApiResponse> => {
    const response = await api.delete('/business-plan');
    return response.data;
  },

  // Real-time updates
  updateBusinessPlanRealTime: async (step: string, data: any, source: string = 'dashboard'): Promise<ApiResponse<{ businessPlan: BusinessPlan; progress: BusinessPlanProgress }>> => {
    const response = await api.post('/webhook/business-plan/update', { step, data, source });
    return response.data;
  },

  // Sync progress in real-time
  syncProgress: async (): Promise<ApiResponse<BusinessPlanProgress>> => {
    const response = await api.get('/webhook/business-plan/progress');
    return response.data;
  },

  // Auto-save functionality
  autoSave: async (data: any, context: string = 'general'): Promise<ApiResponse> => {
    const response = await api.post('/webhook/business-plan/auto-save', { data, context });
    return response.data;
  },

  // Get latest updates
  getLatestUpdates: async (): Promise<ApiResponse<{ businessPlanUpdate?: RealTimeUpdate; progressUpdate?: BusinessPlanProgress }>> => {
    const response = await api.get('/webhook/business-plan/updates');
    return response.data;
  },

  // Batch updates
  batchUpdate: async (updates: Array<{ step: string; data: any; source?: string }>): Promise<ApiResponse> => {
    const response = await api.post('/webhook/business-plan/batch-updates', { updates });
    return response.data;
  },
};

// Dashboard API
export const dashboardAPI = {
  getDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await api.get('/dashboard');
    return response.data;
  },

  getBusinessPlan: async (): Promise<ApiResponse<BusinessPlan>> => {
    const response = await api.get('/dashboard/business-plan');
    return response.data;
  },

  updateBusinessPlanStep: async (stepId: string, completed: boolean, data?: any): Promise<ApiResponse> => {
    const response = await api.put('/dashboard/business-plan', { stepId, completed, data });
    return response.data;
  },

  getMessages: async (page: number = 1, limit: number = 20): Promise<ApiResponse<{ messages: Message[]; pagination: any }>> => {
    const response = await api.get(`/dashboard/messages?page=${page}&limit=${limit}`);
    return response.data;
  },

  getStats: async (): Promise<ApiResponse> => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
};

// Subscription API
export const subscriptionAPI = {
  getPlans: async (language: string = 'pt-BR'): Promise<ApiResponse<{ plans: SubscriptionPlan[]; currency: string }>> => {
    const response = await api.get(`/subscriptions/plans?language=${language}`);
    return response.data;
  },

  createSubscription: async (planType: string, phoneNumber?: string, language: string = 'pt-BR'): Promise<ApiResponse<{ checkoutUrl?: string; redirectUrl?: string }>> => {
    const response = await api.post('/subscriptions/checkout', { planType, phoneNumber, language });
    return response.data;
  },

  getSubscriptionStatus: async (): Promise<ApiResponse> => {
    const response = await api.get('/subscriptions/status');
    return response.data;
  },

  cancelSubscription: async (): Promise<ApiResponse> => {
    const response = await api.post('/subscriptions/cancel');
    return response.data;
  },

  upgradeSubscription: async (newPlanType: string): Promise<ApiResponse<{ checkoutUrl: string }>> => {
    const response = await api.post('/subscriptions/upgrade', { newPlanType });
    return response.data;
  },
};

// Messages API
export const messagesAPI = {
  getAllMessages: async (): Promise<ApiResponse> => {
    const response = await api.get('/messages');
    return response.data;
  },

  getMessagesByUser: async (userId: string): Promise<ApiResponse> => {
    const response = await api.get(`/messages/user/${userId}`);
    return response.data;
  },

  deleteMessage: async (messageId: string): Promise<ApiResponse> => {
    const response = await api.delete(`/messages/${messageId}`);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getAllUsers: async (): Promise<ApiResponse> => {
    const response = await api.get('/users');
    return response.data;
  },

  getUserById: async (userId: string): Promise<ApiResponse> => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  updateUserStatus: async (userId: string, status: string): Promise<ApiResponse> => {
    const response = await api.put(`/users/${userId}/status`, { status });
    return response.data;
  },
};

// Analytics API
export const analyticsAPI = {
  getAIPerformance: async (startDate?: string, endDate?: string): Promise<ApiResponse> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await api.get(`/analytics/ai-performance?${params.toString()}`);
    return response.data;
  },

  getUserJourney: async (): Promise<ApiResponse> => {
    const response = await api.get('/analytics/user-journey');
    return response.data;
  },

  getConversionAnalytics: async (): Promise<ApiResponse> => {
    const response = await api.get('/analytics/conversion');
    return response.data;
  },

  getRealTimeMetrics: async (): Promise<ApiResponse> => {
    const response = await api.get('/analytics/real-time');
    return response.data;
  },

  getDashboardAnalytics: async (): Promise<ApiResponse> => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  // Get all users with filtering and pagination
  getAllUsers: async (filters?: {
    subscriptionStatus?: 'all' | 'free' | 'pro';
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ users: AdminUser[]; total: number; page: number; totalPages: number }>> => {
    const params = new URLSearchParams();
    if (filters?.subscriptionStatus) params.append('subscriptionStatus', filters.subscriptionStatus);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    
    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  },

  // Get user by ID with detailed information
  getUserById: async (userId: string): Promise<ApiResponse<{ user: AdminUser }>> => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  // Get user chat history
  getUserChatHistory: async (userId: string, filters?: {
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<ChatHistory>> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    
    const response = await api.get(`/admin/users/${userId}/chat-history?${params.toString()}`);
    return response.data;
  },

  // Get admin dashboard statistics
  getAdminStats: async (): Promise<ApiResponse<AdminStats>> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Update user subscription status
  updateUserSubscription: async (userId: string, subscriptionStatus: 'free' | 'pro'): Promise<ApiResponse> => {
    const response = await api.put(`/admin/users/${userId}/subscription`, { subscriptionStatus });
    return response.data;
  },

  // Delete user (admin only)
  deleteUser: async (userId: string): Promise<ApiResponse> => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Get user business plan
  getUserBusinessPlan: async (userId: string): Promise<ApiResponse<{ businessPlan: BusinessPlan }>> => {
    const response = await api.get(`/admin/users/${userId}/business-plan`);
    return response.data;
  },

  // Export user data
  exportUserData: async (userId: string): Promise<ApiResponse<{ downloadUrl: string }>> => {
    const response = await api.post(`/admin/users/${userId}/export`);
    return response.data;
  },
};

// Utility functions
export const setAuthToken = (token: string) => {
  localStorage.setItem('authToken', token);
};

export const setRefreshToken = (token: string) => {
  localStorage.setItem('refreshToken', token);
};

export const clearAuthTokens = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('refreshToken');
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('authToken');
};

// Export the axios instance for custom requests
export default api; 