import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Target, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const FechamentoSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'fechamento', cta: 'final' });
    navigate('/checkout');
  };

  return (
    <section 
      id="fechamento" 
      className="py-16 sm:py-20 bg-gradient-to-br from-primary-soft to-background"
      data-section="fechamento"
    >
      <div className="container mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-foreground mb-6">
            {t('landing.fechamento.title')}
          </h2>
          
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            {t('landing.fechamento.subtitle')}
          </p>

          <div className="prose prose-lg max-w-none mb-12">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              {t('landing.fechamento.persuasive')}
            </p>
            
            <div className="flex items-center justify-center gap-2 mb-8">
              <Target className="w-5 h-5 text-primary" />
              <p className="text-lg font-semibold text-foreground">
                {t('landing.fechamento.highlight')}
              </p>
            </div>
            
            <p className="text-lg text-muted-foreground">
              {t('landing.fechamento.decision')}
            </p>
          </div>

          {/* Final CTA */}
          <div className="space-y-4">
            <Button 
              onClick={handleCTAClick}
              className="bg-primary hover:bg-primary-hover text-primary-foreground px-12 py-8 text-xl font-semibold"
              data-cta="final"
              aria-label={t('landing.fechamento.cta.button')}
            >
              {t('landing.fechamento.cta.button')}
              <ArrowRight className="w-6 h-6 ml-3" />
            </Button>
            <p className="text-muted-foreground">
              {t('landing.fechamento.cta.subtitle')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}; 