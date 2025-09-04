import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, MessageSquare, BarChart3, Users, TrendingUp } from "lucide-react";
import { subscriptionAPI, authAPI, isAuthenticated } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro'>('pro');
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);
  const [userPhoneNumber, setUserPhoneNumber] = useState<string | null>(null);
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false);

  const params = useParams();
  const urlPhoneNumber = params.phoneNumber;

  // Check authentication and get user phone number
  useEffect(() => {
    const checkAuthAndPhone = async () => {
      try {
        if (urlPhoneNumber) {
          // If phone number is in URL, use it
          setUserPhoneNumber(urlPhoneNumber);
        } else if (isAuthenticated()) {
          setIsUserAuthenticated(true);
          // Get current user to get phone number
          const response = await authAPI.getCurrentUser();
          if (response.success && response.data?.user?.phoneNumber) {
            setUserPhoneNumber(response.data.user.phoneNumber);
          }
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        // If there's an error and no phone number, redirect to login
        if (!urlPhoneNumber) {
          navigate('/login');
        }
      }
    };

    checkAuthAndPhone();
  }, [navigate, urlPhoneNumber]);

  // Load plans from API
  useEffect(() => {
    const loadPlans = async () => {
      try {
        setPlansLoading(true);
        setPlans([
          {
            id: 'free',
            name: t('checkout.free.name'),
            price: t('checkout.free.price'),
            description: t('checkout.free.description'),
            features: t('checkout.free.features', { returnObjects: true }) as string[],
            limitations: t('checkout.free.limitations', { returnObjects: true }) as string[],
            buttonText: t('checkout.free.buttonText'),
            popular: false
          },
          {
            id: 'pro',
            name: t('checkout.pro.name'),
            price: t('checkout.pro.price'),
            period: t('checkout.pro.period'),
            description: t('checkout.pro.description'),
            features: t('checkout.pro.features', { returnObjects: true }) as string[],
            buttonText: t('checkout.pro.buttonText'),
            popular: true
          }
        ]);
      } finally {
        setPlansLoading(false);
      }
    };

    loadPlans();
  }, [i18n.language, t]);

  const handleCheckout = async (planType: 'free' | 'pro') => {
    // Ensure we have a phone number before proceeding
    if (!userPhoneNumber) {
      // toast({
      //   title: t('common.error'),
      //   description: 'Phone number is required to proceed with checkout',
      //   variant: "destructive",
      // });
      navigate('/login');
      return;
    }

    setLoading(true);

    try {
      const response = await subscriptionAPI.createSubscription(planType, userPhoneNumber, i18n.language);

      if (response.success && response.data) {
        if (response.data.checkoutUrl) {
          // Redirect to Stripe checkout
          window.location.href = response.data.checkoutUrl;
        } else if (response.data.redirectUrl) {
          // Redirect to dashboard for free plan
          navigate(response.data.redirectUrl);
        }
      } else {
        toast({
          title: t('common.error'),
          description: response.message || 'Failed to create subscription',
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: t('common.error'),
        description: 'Failed to process checkout',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking authentication
  if (!userPhoneNumber && !isUserAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            {t('checkout.title')}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('checkout.description')}
          </p>
          {userPhoneNumber && (
            <div className="mt-4 p-3 bg-primary-soft rounded-lg inline-block">
              <p className="text-sm text-primary">
                📱 {t('checkout.phoneNumber')}: {userPhoneNumber}
              </p>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
          {plansLoading ? (
            <div className="col-span-2 text-center py-8">
              <p>{t('common.loading')}</p>
            </div>
          ) : (
            plans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative overflow-hidden flex flex-col h-full transition-all duration-300 hover:shadow-xl ${selectedPlan === plan.id ? 'ring-2 ring-primary' : ''
                  } ${plan.popular ? 'shadow-large' : 'shadow-medium'}`}
                onClick={() => setSelectedPlan(plan.id as 'free' | 'pro')}
              >
                {plan.popular && (
                  <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                    <Star className="w-3 h-3 mr-1" />
                    {t('checkout.mostPopular')}
                  </Badge>
                )}

                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <CardDescription className="text-base">{plan.description}</CardDescription>
                  <div className="flex items-baseline mt-4">
                    <span className="text-4xl font-bold text-primary">{plan.price}</span>
                    {plan.period && (
                      <span className="text-muted-foreground ml-1">{plan.period}</span>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col justify-between h-full space-y-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                    {plan.limitations && plan.limitations.map((limitation, index) => (
                      <li key={index} className="flex items-center gap-3 opacity-60">
                        <div className="w-5 h-5 rounded-full border-2 border-muted-foreground flex-shrink-0" />
                        <span className="text-muted-foreground line-through">{limitation}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full py-6 text-lg font-semibold ${plan.popular
                        ? 'bg-primary hover:bg-primary-hover text-primary-foreground'
                        : 'bg-secondary hover:bg-accent'
                      }`}
                    onClick={() => handleCheckout(plan.id as 'free' | 'pro')}
                    disabled={loading}
                  >
                    {loading ? t('common.loading') : plan.buttonText}
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Features Showcase */}
        <div className="bg-card rounded-3xl p-8 shadow-medium max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">{t('checkout.showcase.title')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('checkout.showcase.whatsapp.title')}</h3>
              <p className="text-muted-foreground text-sm">{t('checkout.showcase.whatsapp.description')}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('checkout.showcase.analytics.title')}</h3>
              <p className="text-muted-foreground text-sm">{t('checkout.showcase.analytics.description')}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-soft rounded-xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('checkout.showcase.growth.title')}</h3>
              <p className="text-muted-foreground text-sm">{t('checkout.showcase.growth.description')}</p>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <Button variant="outline" onClick={() => navigate('/')}>
            {t('checkout.backToHome')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;