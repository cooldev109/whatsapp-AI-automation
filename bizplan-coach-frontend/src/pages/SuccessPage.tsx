import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MessageSquare, ArrowRight } from "lucide-react";
import { isAuthenticated, setAuthToken, setRefreshToken, subscriptionAPI } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const SuccessPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  
  // Check subscription status when component mounts
  useEffect(() => {
    const checkSubscription = async () => {
      try {
        if (isAuthenticated()) {
          navigate('/dashboard');
        } else {
          // Get phone number from URL parameters
          const phoneNumber = searchParams.get('phoneNumber');
          if (phoneNumber) {
            // Redirect to login with phone number to prevent infinite loop
            navigate(`/login?phoneNumber=${phoneNumber}`);
          } else {
            navigate('/login');
          }
        }
      } catch (error) {
        console.error('Failed to check subscription:', error);
        toast({
          title: t('common.error'),
          description: 'Failed to verify subscription status',
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, [searchParams, toast, t, navigate]);

  const handleOpenWhatsApp = () => {
    const phoneNumber = import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || "1234567890";
    const message = encodeURIComponent(t('dashboard.recentMessages.continueChat'));
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-lg">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  const isPro = isAuthenticated();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-large text-center">
          <CardHeader className="pb-4">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-primary-foreground" />
            </div>
            <CardTitle className="text-3xl font-bold text-foreground mb-4">
              {isPro ? t('success.title') : 'Bem-vindo ao Plano Gratuito! 🎉'}
            </CardTitle>
            <p className="text-lg text-muted-foreground">
              {isPro ? t('success.description') : 'Seu plano gratuito foi ativado com sucesso. Comece a explorar nossos recursos!'}
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* What's Next */}
            <div className="bg-primary-soft rounded-2xl p-6">
              <h3 className="text-xl font-semibold mb-4">{t('success.whatsNext')}</h3>
              <div className="space-y-3 text-left">
                {(t('success.steps', { returnObjects: true }) as string[]).map((step, index) => (
                  <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-primary-foreground font-bold">{index + 1}</span>
                  </div>
                    <p className="text-foreground">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {isPro && (
              <Button 
                onClick={handleOpenWhatsApp}
                className="flex-1 bg-[#25D366] hover:bg-[#20BA5A] text-white font-semibold py-6 text-lg"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                  {t('success.startWhatsApp')}
              </Button>
              )}
              <Button 
                onClick={() => navigate('/dashboard')}
                variant={isPro ? "outline" : "default"}
                className="flex-1 py-6 text-lg"
              >
                {t('success.goToDashboard')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* Contact Info */}
            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground mb-2">
                {t('success.needHelp')}
              </p>
              <p className="text-sm text-foreground font-medium">
                {t('success.contactUs')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuccessPage;