import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useEffect, useState } from 'react';
import { 
  getCurrentLanguage, 
  changeLanguage, 
  getNextLanguage, 
  formatLanguageCode,
  getLanguageDisplayName,
  type SupportedLanguage 
} from '@/utils/languageUtils';

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(getCurrentLanguage());

  // Initialize language from localStorage on component mount
  useEffect(() => {
    const savedLanguage = getCurrentLanguage();
    if (savedLanguage !== i18n.language) {
      i18n.changeLanguage(savedLanguage);
      setCurrentLanguage(savedLanguage);
    }
  }, [i18n]);

  // Listen for language changes
  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      if (lng === 'pt-BR' || lng === 'en') {
        setCurrentLanguage(lng as SupportedLanguage);
      }
    };

    i18n.on('languageChanged', handleLanguageChange);

    // Listen for custom language change events
    const handleCustomLanguageChange = (event: CustomEvent) => {
      setCurrentLanguage(event.detail.language);
    };

    window.addEventListener('languageChanged', handleCustomLanguageChange as EventListener);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
      window.removeEventListener('languageChanged', handleCustomLanguageChange as EventListener);
    };
  }, [i18n]);

  const toggleLanguage = async () => {
    try {
      const newLang = getNextLanguage(currentLanguage);
      await changeLanguage(newLang);
      setCurrentLanguage(newLang);
    } catch (error) {
      console.error('Error changing language:', error);
    }
  };

  // Get language display name
  const getLanguageDisplay = () => {
    return formatLanguageCode(currentLanguage);
  };

  const getTooltipText = () => {
    const nextLanguage = getNextLanguage(currentLanguage);
    return `Switch to ${getLanguageDisplayName(nextLanguage)}`;
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2"
      title={getTooltipText()}
    >
      <Globe className="w-4 h-4" />
      {getLanguageDisplay()}
    </Button>
  );
}; 