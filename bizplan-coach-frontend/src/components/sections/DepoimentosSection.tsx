import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, CreditCard, CheckCircle, Users, Clock, Zap, TrendingDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const DepoimentosSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'depoimentos', cta: 'primary' });
    navigate('/checkout');
  };

  const testimonials = [
    {
      text: t('landing.depoimentos.testimonials.0.text'),
      author: t('landing.depoimentos.testimonials.0.author')
    },
    {
      text: t('landing.depoimentos.testimonials.1.text'),
      author: t('landing.depoimentos.testimonials.1.author')
    },
    {
      text: t('landing.depoimentos.testimonials.2.text'),
      author: t('landing.depoimentos.testimonials.2.author')
    }
  ];

  const stats = [
    { number: "+2000", label: t('landing.depoimentos.stats.plans'), icon: Users },
    { number: "24/7", label: t('landing.depoimentos.stats.support'), icon: Clock },
    { number: "segundos", label: t('landing.depoimentos.stats.response'), icon: Zap },
    { number: "90%", label: t('landing.depoimentos.stats.cost'), icon: TrendingDown }
  ];

  const trustSeals = [
    { icon: Shield, text: t('landing.depoimentos.trustSeals.dataProtection') },
    { icon: CreditCard, text: t('landing.depoimentos.trustSeals.securePayment') },
    { icon: CheckCircle, text: t('landing.depoimentos.trustSeals.satisfaction') }
  ];

  return (
    <section 
      id="depoimentos" 
      className="py-16 sm:py-20 bg-background"
      data-section="depoimentos"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.depoimentos.title')}
          </h2>
        </div>

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="shadow-medium hover:shadow-large transition-shadow duration-300">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4 leading-relaxed italic">
                  "{testimonial.text}"
                </p>
                <p className="font-semibold text-foreground">
                  — {testimonial.author}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="flex items-center justify-center mb-2">
                <stat.icon className="w-8 h-8 text-primary mr-2" />
                <div className="text-3xl font-bold text-primary">
                  {stat.number}
                </div>
              </div>
              <p className="text-muted-foreground">
                {stat.label}
              </p>
            </div>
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

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            {t('landing.depoimentos.cta.title')}
          </h3>
          <p className="text-xl text-muted-foreground mb-8">
            {t('landing.depoimentos.cta.subtitle')}
          </p>
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold"
            data-cta="primary"
            aria-label={t('landing.hero.ctaPrimary')}
          >
            {t('landing.hero.ctaPrimary')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
}; 