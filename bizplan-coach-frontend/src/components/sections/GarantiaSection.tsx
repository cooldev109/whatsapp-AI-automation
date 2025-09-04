import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Clock, CreditCard, CheckCircle, Zap, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const GarantiaSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'garantia', cta: 'garantia' });
    navigate('/checkout');
  };

  const guaranteeFeatures = [
    t('landing.garantia.features.0'),
    t('landing.garantia.features.1'),
    t('landing.garantia.features.2')
  ];

  const visualElements = [
    { icon: Shield, text: t('landing.garantia.visualElements.guarantee') },
    { icon: Clock, text: t('landing.garantia.visualElements.cancellation') },
    { icon: CreditCard, text: t('landing.garantia.visualElements.payment') }
  ];

  return (
    <section 
      id="garantia" 
      className="py-16 sm:py-20 bg-background"
      data-section="garantia"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.garantia.title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {t('landing.garantia.subtitle')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Main content */}
          <div>
            <div className="prose prose-lg max-w-none">
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                {t('landing.garantia.description')}
              </p>
              
              <ul className="space-y-3 mb-8">
                {guaranteeFeatures.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="bg-primary-soft p-6 rounded-lg border border-primary/20">
                <p className="text-foreground font-semibold">
                  {t('landing.garantia.refund')}
                </p>
              </div>
            </div>
          </div>

          {/* Visual elements */}
          <div className="space-y-6">
            {visualElements.map((element, index) => (
              <Card key={index} className="shadow-medium">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-soft rounded-lg flex items-center justify-center">
                      <element.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">
                        {element.text}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold"
            data-cta="garantia"
            aria-label={t('landing.garantia.cta.button')}
          >
            {t('landing.garantia.cta.button')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
}; 