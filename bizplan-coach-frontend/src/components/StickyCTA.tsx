import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface StickyCTAProps {
  variant: 'A' | 'B';
}

export const StickyCTA = ({ variant }: StickyCTAProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    const heroSection = document.querySelector('#hero');
    if (heroSection) {
      observer.observe(heroSection);
    }

    return () => {
      if (heroSection) {
        observer.unobserve(heroSection);
      }
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border p-4 md:hidden">
      <Button
        onClick={() => navigate('/checkout')}
        className="w-full bg-primary hover:bg-primary-hover text-primary-foreground py-4 text-lg font-semibold"
        data-cta="primary"
        aria-label={t('landing.hero.ctaPrimary')}
      >
        {t('landing.hero.ctaPrimary')}
      </Button>
      <p className="text-center text-sm text-muted-foreground mt-2">
        {t('landing.hero.microcopy')}
      </p>
    </div>
  );
}; 