import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, X, Shield, Clock, CreditCard, DollarSign, Calendar, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const PrecosSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'precos', cta: 'primary' });
    navigate('/checkout');
  };

  const comparisonFeatures = [
    { feature: 'Reuniões presenciais', traditional: true, bizplan: false },
    { feature: 'Horários limitados', traditional: true, bizplan: false },
    { feature: 'Preço médio: R$ 300/hora', traditional: true, bizplan: false },
    { feature: 'Plano de negócios: a partir de R$ 3.000', traditional: true, bizplan: false },
    { feature: 'Sem acompanhamento contínuo', traditional: true, bizplan: false },
    { feature: 'Disponível 24h por dia, 7 dias por semana', traditional: false, bizplan: true },
    { feature: 'Consultoria em marketing, finanças, gestão, tributário e mais', traditional: false, bizplan: true },
    { feature: 'Plano de negócios personalizado em minutos', traditional: false, bizplan: true },
    { feature: 'Acompanhamento contínuo por WhatsApp', traditional: false, bizplan: true },
    { feature: 'Preço acessível para qualquer empreendedor', traditional: false, bizplan: true }
  ];

  const plans = [
    {
      name: t('landing.precos.plans.monthly.name'),
      price: t('landing.precos.plans.monthly.price'),
      period: t('landing.precos.plans.monthly.period'),
      description: t('landing.precos.plans.monthly.description'),
      popular: false
    },
    {
      name: t('landing.precos.plans.yearly.name'),
      price: t('landing.precos.plans.yearly.price'),
      period: t('landing.precos.plans.yearly.period'),
      description: t('landing.precos.plans.yearly.description'),
      popular: true
    }
  ];

  const trustSeals = [
    { icon: Shield, text: t('landing.precos.trustSeals.guarantee') },
    { icon: Clock, text: t('landing.precos.trustSeals.noCommitment') },
    { icon: CreditCard, text: t('landing.precos.trustSeals.securePayment') }
  ];

  return (
    <section 
      id="precos" 
      className="py-16 sm:py-20 bg-background"
      data-section="precos"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.precos.title')}
          </h2>
        </div>

        {/* Comparison Table */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="text-xl text-center flex items-center justify-center gap-2">
                <Calendar className="w-5 h-5" />
                {t('landing.precos.comparison.traditional')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {comparisonFeatures.filter(f => f.traditional).map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <X className="w-5 h-5 text-red-500" />
                    <span className="text-muted-foreground">{feature.feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="shadow-medium border-primary">
            <CardHeader>
              <CardTitle className="text-xl text-center text-primary flex items-center justify-center gap-2">
                <TrendingUp className="w-5 h-5" />
                {t('landing.precos.comparison.bizplan')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {comparisonFeatures.filter(f => f.bizplan).map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-foreground">{feature.feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-8 mb-16 max-w-4xl mx-auto">
          {plans.map((plan, index) => (
            <Card key={index} className={`shadow-medium ${plan.popular ? 'border-primary' : ''}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    {plan.name}
                  </CardTitle>
                  {plan.popular && (
                    <Badge variant="secondary" className="bg-primary text-primary-foreground">
                      {t('landing.precos.plans.yearly.popular')}
                    </Badge>
                  )}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <p className="text-muted-foreground">{plan.description}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('landing.precos.note')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Trust Seals */}
        <div className="flex flex-wrap justify-center gap-6 mb-12">
          {trustSeals.map((seal, index) => (
            <div key={index} className="flex items-center gap-2">
              <seal.icon className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-muted-foreground">
                {seal.text}
              </span>
            </div>
          ))}
        </div>

        {/* Value Reinforcement */}
        <div className="text-center mb-12">
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {t('landing.precos.valueReinforcement')}
          </p>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold mb-4"
            data-cta="primary"
            aria-label={t('landing.precos.cta.button')}
          >
            {t('landing.precos.cta.button')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="text-muted-foreground">
            {t('landing.precos.cta.subtitle')}
          </p>
        </div>
      </div>
    </section>
  );
}; 