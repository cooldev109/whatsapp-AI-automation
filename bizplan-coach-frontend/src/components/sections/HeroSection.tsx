import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Brain, MessageSquare, BookOpen, RefreshCw, Zap, Target, Shield, TrendingUp } from 'lucide-react';
import { getVariantFromURL, scrollToAnchor } from '@/utils/abTest';
import { useTranslation } from 'react-i18next';
import heroImage from '@/assets/hero-business.jpg';

interface HeroSectionProps {
  variant: 'A' | 'B';
}

export const HeroSection = ({ variant }: HeroSectionProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = (ctaType: string) => {
    console.log({ section: 'hero', cta: ctaType, variant });
    navigate('/checkout');
  };

  const handleSecondaryClick = () => {
    console.log({ section: 'hero', cta: 'secondary', variant });
    scrollToAnchor('#como-funciona');
  };

  const valuePills = [
    { icon: Target, text: t('landing.hero.valuePills.customized') },
    { icon: MessageSquare, text: t('landing.hero.valuePills.consulting') },
    { icon: Shield, text: t('landing.hero.valuePills.history') },
    { icon: TrendingUp, text: t('landing.hero.valuePills.revisions') }
  ];

  return (
    <section 
      id="hero" 
      className="relative overflow-hidden bg-gradient-to-br from-primary-soft to-background"
      data-section="hero"
      data-variant={variant}
    >
      <div className="container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Badge variant="secondary" className="text-sm">
                <Zap className="w-3 h-3 mr-1" />
                {t('landing.hero.badge')}
              </Badge>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              {t('landing.hero.title')}
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {t('landing.hero.description')}
            </p>

            {/* Value Pills */}
            <ul role="list" className="flex flex-wrap gap-3 mb-8">
              {valuePills.map((pill, index) => (
                <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <pill.icon className="w-4 h-4 text-primary" />
                  <span>{pill.text}</span>
                </li>
              ))}
            </ul>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button 
                onClick={() => handleCTAClick('primary')}
                className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold"
                data-cta="primary"
                aria-label={t('landing.hero.ctaPrimary')}
              >
                {t('landing.hero.ctaPrimary')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSecondaryClick}
                className="px-8 py-6 text-lg"
                data-cta="secondary"
                aria-label={t('landing.hero.ctaSecondary')}
              >
                {t('landing.hero.ctaSecondary')}
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              {t('landing.hero.microcopy')}
            </p>

            {/* Disclaimer */}
            <p className="text-xs text-muted-foreground mt-8 pt-4 border-t border-border">
              {t('landing.hero.disclaimer')}
            </p>
          </div>

          <div className="relative">
            <img 
              src={heroImage} 
              alt={t('landing.hero.imageAlt', 'Bizplan I.A demonstration - WhatsApp conversation generating executive summary')} 
              className="rounded-3xl shadow-large w-full"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent rounded-3xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
}; 