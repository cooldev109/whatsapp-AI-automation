import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, BarChart3, MessageSquare, Play, ClipboardList, Target, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const DemoSection = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleCTAClick = () => {
    console.log({ section: 'demo', cta: 'mini' });
    navigate('/checkout');
  };

  const timelineSteps = [
    {
      icon: ClipboardList,
      title: t('landing.demo.timeline.step1.title'),
      description: t('landing.demo.timeline.step1.description')
    },
    {
      icon: Target,
      title: t('landing.demo.timeline.step2.title'),
      description: t('landing.demo.timeline.step2.description')
    },
    {
      icon: Clock,
      title: t('landing.demo.timeline.step3.title'),
      description: t('landing.demo.timeline.step3.description')
    }
  ];

  return (
    <section 
      id="demo" 
      className="py-16 sm:py-20 bg-muted/30"
      data-section="demo"
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('landing.demo.title')}
          </h2>
        </div>

        {/* Timeline */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {timelineSteps.map((step, index) => (
            <Card key={index} className="shadow-medium hover:shadow-large transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mb-4">
                  <step.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Video Demo (Optional) */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="bg-white rounded-2xl shadow-large p-8 border border-border">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="w-8 h-8 text-primary-foreground ml-1" />
                </div>
                <p className="text-lg font-semibold text-foreground mb-2">
                  {t('landing.demo.video.title')}
                </p>
                <p className="text-muted-foreground">
                  {t('landing.demo.video.description')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mini CTA */}
        <div className="text-center">
          <Button 
            onClick={handleCTAClick}
            className="bg-primary hover:bg-primary-hover text-primary-foreground px-8 py-6 text-lg font-semibold mb-4"
            data-cta="mini"
            aria-label={t('landing.demo.cta.button')}
          >
            {t('landing.demo.cta.button')}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="text-lg text-muted-foreground">
            {t('landing.demo.cta.description')}
          </p>
        </div>
      </div>
    </section>
  );
}; 