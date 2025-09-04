import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslations from './locales/en.json';
import ptBrTranslations from './locales/pt-BR.json';

const resources = {
  en: {
    translation: enTranslations,
  },
  'pt-BR': {
    translation: ptBrTranslations,
  },
};

// Get saved language from localStorage or use default
const getInitialLanguage = () => {
  const savedLanguage = localStorage.getItem('i18nextLng');
  if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'pt-BR')) {
    return savedLanguage;
  }
  return 'pt-BR'; // Default to Portuguese Brazil
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    lng: getInitialLanguage(), // Use saved language or default
    debug: false,

    interpolation: {
      escapeValue: false,
    },

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
      lookupSessionStorage: 'i18nextLng',
      lookupCookie: 'i18nextLng',
      lookupQuerystring: 'lng',
      lookupFromPathIndex: 0,
      lookupFromSubdomainIndex: 0,
      
      // Exclude some languages from detection
      excludeCacheFor: ['cimode'],
      
      // Convert language codes
      convertDetectedLanguage: (lng: string) => {
        // Map browser language codes to our supported languages
        if (lng.startsWith('pt')) {
          return 'pt-BR';
        }
        if (lng.startsWith('en')) {
          return 'en';
        }
        return lng;
      },
    },

    // React i18next options
    react: {
      useSuspense: false, // Disable suspense for better SSR compatibility
    },
  });

// Ensure language is saved to localStorage when changed
i18n.on('languageChanged', (lng) => {
  localStorage.setItem('i18nextLng', lng);
  });

export default i18n; 