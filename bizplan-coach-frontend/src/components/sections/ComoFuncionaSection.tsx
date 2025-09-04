import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MessageSquare, FileText, Brain, Users, Target, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const ComoFuncionaSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'como-funciona', cta: 'primary' });
    navigate('/checkout');
  };

  const steps = [
    {
      icon: Users,
      title: t('landing.comoFunciona.steps.step1.title'),
      subtitle: t('landing.comoFunciona.steps.step1.subtitle'),
      description: t('landing.comoFunciona.steps.step1.description'),
      benefit: t('landing.comoFunciona.steps.step1.benefit')
    },
    {
      icon: Target,
      title: t('landing.comoFunciona.steps.step2.title'),
      subtitle: t('landing.comoFunciona.steps.step2.subtitle'),
      description: t('landing.comoFunciona.steps.step2.description'),
      benefit: t('landing.comoFunciona.steps.step2.benefit')
    },
    {
      icon: Clock,
      title: t('landing.comoFunciona.steps.step3.title'),
      subtitle: t('landing.comoFunciona.steps.step3.subtitle'),
      description: t('landing.comoFunciona.steps.step3.description'),
      benefit: t('landing.comoFunciona.steps.step3.benefit')
    }
  ];

  return (
    <section 
      id="como-funciona" 
      className="py-16 sm:py-20 bg-background"
      data-section="como-funciona"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.comoFunciona.title')}
          </h2>
        </div>
        
                  <div className="grid md:grid-cols-3 gap-8 mb-12">
            {steps.map((step, index) => (
              <Card key={index} className="shadow-medium hover:shadow-large transition-shadow duration-300">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mb-4">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl mb-2">{step.title}</CardTitle>
                  <p className="text-primary font-semibold">{step.subtitle}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {step.description}
                  </p>
                  <p className="text-sm text-muted-foreground italic">
                    {step.benefit}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

        <div className="text-center">
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold mb-4"
            data-cta="primary"
            aria-label={t('landing.comoFunciona.cta')}
          >
            {t('landing.comoFunciona.cta')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="text-sm text-muted-foreground">
            {t('landing.comoFunciona.microcopy')}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {t('landing.comoFunciona.extraMicrocopy')}
          </p>
        </div>
      </div>
    </section>
  );
}; 