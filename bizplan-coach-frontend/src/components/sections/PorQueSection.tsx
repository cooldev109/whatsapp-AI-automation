import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Bot, MessageSquare, RefreshCw, TrendingUp, Lightbulb, FileText, Target, Shield, Clock, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const PorQueSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'por-que', cta: 'primary' });
    navigate('/checkout');
  };

  const benefits = [
    {
      icon: Target,
      title: t('landing.porQue.benefits.customized'),
      description: t('landing.porQue.benefits.customized')
    },
    {
      icon: Zap,
      title: t('landing.porQue.benefits.aiConsulting'),
      description: t('landing.porQue.benefits.aiConsulting')
    },
    {
      icon: MessageSquare,
      title: t('landing.porQue.benefits.whatsapp'),
      description: t('landing.porQue.benefits.whatsapp')
    },
    {
      icon: RefreshCw,
      title: t('landing.porQue.benefits.unlimited'),
      description: t('landing.porQue.benefits.unlimited')
    },
    {
      icon: TrendingUp,
      title: t('landing.porQue.benefits.strategic'),
      description: t('landing.porQue.benefits.strategic')
    },
    {
      icon: Lightbulb,
      title: t('landing.porQue.benefits.growth'),
      description: t('landing.porQue.benefits.growth')
    }
  ];

  return (
    <section 
      id="por-que" 
      className="py-16 sm:py-20 bg-muted/30"
      data-section="por-que"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.porQue.title')}
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
          {/* Visual reinforcement - Mockup */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-large p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold">Bizplan I.A</p>
                  <p className="text-sm text-muted-foreground">Online</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-green-100 p-3 rounded-lg">
                  <p className="text-sm">Olá! Vou te ajudar a criar seu plano de negócios. Primeiro, me conte sobre sua ideia...</p>
                </div>
                <div className="bg-gray-100 p-3 rounded-lg ml-8">
                  <p className="text-sm">Quero abrir uma padaria na minha cidade...</p>
                </div>
              </div>
            </div>
            <div className="mt-6 bg-white rounded-lg shadow-medium p-4 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">Plano de Negócios - Padaria</span>
              </div>
              <div className="text-xs text-muted-foreground">
                <p>• Análise de mercado</p>
                <p>• Projeções financeiras</p>
                <p>• Estratégias de marketing</p>
                <p>• Estrutura legal</p>
              </div>
            </div>
          </div>

          {/* Benefits list */}
          <div className="space-y-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="border-0 shadow-none bg-transparent">
                <CardContent className="p-0">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary-soft rounded-lg flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="max-w-3xl mx-auto mb-8">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              {t('landing.porQue.cta.title')}
            </h3>
            <p className="text-xl text-muted-foreground">
              {t('landing.porQue.cta.subtitle')}
            </p>
          </div>
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold"
            data-cta="primary"
            aria-label={t('landing.porQue.cta.button')}
          >
            {t('landing.porQue.cta.button')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

 