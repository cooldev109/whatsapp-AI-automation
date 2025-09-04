import i18n from 'i18next';

// Language configuration
export const SUPPORTED_LANGUAGES = {
  'pt-BR': {
    code: 'pt-BR',
    name: 'Português',
    nativeName: 'Português',
    flag: '🇧🇷'
  },
  'en': {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸'
  }
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;

// LocalStorage keys
const LANGUAGE_STORAGE_KEY = 'i18nextLng';
const USER_LANGUAGE_PREFERENCE_KEY = 'userLanguagePreference';

/**
 * Get the current language from localStorage or i18n
 */
export const getCurrentLanguage = (): SupportedLanguage => {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (savedLanguage && isSupportedLanguage(savedLanguage)) {
    return savedLanguage;
  }
  return i18n.language as SupportedLanguage || 'pt-BR';
};

/**
 * Check if a language code is supported
 */
export const isSupportedLanguage = (language: string): language is SupportedLanguage => {
  return Object.keys(SUPPORTED_LANGUAGES).includes(language);
};

/**
 * Change the application language and persist to localStorage
 */
export const changeLanguage = async (language: SupportedLanguage): Promise<void> => {
  try {
    // Change the language in i18n
    await i18n.changeLanguage(language);
    
    // Save to localStorage
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    localStorage.setItem(USER_LANGUAGE_PREFERENCE_KEY, language);
    
    // Update document language attribute
    document.documentElement.lang = language;
    
    // Dispatch custom event for other components to listen to
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language } }));
  } catch (error) {
    console.error('Error changing language:', error);
    throw error;
  }
};

/**
 * Initialize language from localStorage on app startup
 */
export const initializeLanguage = (): void => {
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  
  if (savedLanguage && isSupportedLanguage(savedLanguage)) {
    // Set the language in i18n
    i18n.changeLanguage(savedLanguage);
    
    // Update document language attribute
    document.documentElement.lang = savedLanguage;
  } else {
    // Set default language
    const defaultLanguage: SupportedLanguage = 'pt-BR';
    localStorage.setItem(LANGUAGE_STORAGE_KEY, defaultLanguage);
    localStorage.setItem(USER_LANGUAGE_PREFERENCE_KEY, defaultLanguage);
    document.documentElement.lang = defaultLanguage;
  }
};

/**
 * Get language display information
 */
export const getLanguageInfo = (language: SupportedLanguage) => {
  return SUPPORTED_LANGUAGES[language];
};

/**
 * Get all supported languages
 */
export const getSupportedLanguages = () => {
  return Object.values(SUPPORTED_LANGUAGES);
};

/**
 * Get the next language in the rotation
 */
export const getNextLanguage = (currentLanguage: SupportedLanguage): SupportedLanguage => {
  const languages = Object.keys(SUPPORTED_LANGUAGES) as SupportedLanguage[];
  const currentIndex = languages.indexOf(currentLanguage);
  const nextIndex = (currentIndex + 1) % languages.length;
  return languages[nextIndex];
};

/**
 * Get user's preferred language from browser
 */
export const getBrowserLanguage = (): SupportedLanguage => {
  const browserLanguage = navigator.language || navigator.languages?.[0] || 'en';
  
  // Map browser language to supported language
  if (browserLanguage.startsWith('pt')) {
    return 'pt-BR';
  }
  if (browserLanguage.startsWith('en')) {
    return 'en';
  }
  
  return 'pt-BR'; // Default fallback
};

/**
 * Check if language should be auto-detected from browser
 */
export const shouldAutoDetectLanguage = (): boolean => {
  return !localStorage.getItem(USER_LANGUAGE_PREFERENCE_KEY);
};

/**
 * Set user's language preference (disables auto-detection)
 */
export const setUserLanguagePreference = (language: SupportedLanguage): void => {
  localStorage.setItem(USER_LANGUAGE_PREFERENCE_KEY, language);
};

/**
 * Clear user's language preference (enables auto-detection)
 */
export const clearUserLanguagePreference = (): void => {
  localStorage.removeItem(USER_LANGUAGE_PREFERENCE_KEY);
};

/**
 * Get language for API requests
 */
export const getLanguageForAPI = (): string => {
  return getCurrentLanguage();
};

/**
 * Format language code for display
 */
export const formatLanguageCode = (language: SupportedLanguage): string => {
  return language === 'pt-BR' ? 'PT' : 'EN';
};

/**
 * Get language name for display
 */
export const getLanguageDisplayName = (language: SupportedLanguage): string => {
  return SUPPORTED_LANGUAGES[language].name;
}; 