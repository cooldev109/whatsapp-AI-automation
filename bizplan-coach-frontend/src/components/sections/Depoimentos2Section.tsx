import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, CheckCircle, CreditCard, Users, MapPin, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const Depoimentos2Section = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'depoimentos-2', cta: 'primary' });
    navigate('/checkout');
  };

  const testimonials = [
    {
      text: t('landing.depoimentos2.testimonials.0.text'),
      author: t('landing.depoimentos2.testimonials.0.author')
    },
    {
      text: t('landing.depoimentos2.testimonials.1.text'),
      author: t('landing.depoimentos2.testimonials.1.author')
    },
    {
      text: t('landing.depoimentos2.testimonials.2.text'),
      author: t('landing.depoimentos2.testimonials.2.author')
    }
  ];

  const authorityStats = [
    { number: "+2000", label: t('landing.depoimentos2.stats.plans'), icon: Users },
    { number: "+15", label: t('landing.depoimentos2.stats.states'), icon: MapPin },
    { number: "96%", label: t('landing.depoimentos2.stats.satisfaction'), icon: TrendingUp }
  ];

  const trustSeals = [
    { icon: CheckCircle, text: t('landing.depoimentos2.authority.satisfaction') },
    { icon: Shield, text: t('landing.depoimentos2.authority.dataProtected') },
    { icon: CreditCard, text: t('landing.depoimentos2.authority.securePayment') }
  ];

  return (
    <section 
      id="depoimentos-2" 
      className="py-16 sm:py-20 bg-muted/30"
      data-section="depoimentos-2"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.depoimentos2.title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {t('landing.depoimentos2.subtitle')}
          </p>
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

        {/* Authority Stats */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {authorityStats.map((stat, index) => (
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
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold mb-4"
            data-cta="primary"
            aria-label={t('landing.depoimentos2.cta.button')}
          >
            {t('landing.depoimentos2.cta.button')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="text-muted-foreground">
            {t('landing.depoimentos2.cta.subtitle')}
          </p>
        </div>
      </div>
    </section>
  );
}; 