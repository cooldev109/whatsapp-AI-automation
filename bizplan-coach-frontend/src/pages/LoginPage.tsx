import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  MessageSquare, 
  Phone, 
  Shield, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle,
  Zap,
  Users,
  TrendingUp,
  Clock,
  ArrowRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authAPI, setAuthToken, setRefreshToken } from "@/services/api";

const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, i18n } = useTranslation();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [step, setStep] = useState<'phone' | 'verify'>('phone');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;

    setIsLoading(true);
    
    try {
      const response = await authAPI.sendVerificationCode(phoneNumber, i18n.language);
      
      if (response.success) {
        setStep('verify');
        toast({
          title: t('login.codeSent'),
          description: t('login.codeSentDescription', { phoneNumber }),
        });
      } else {
        toast({
          title: t('common.error'),
          description: response.message || t('login.invalidCodeDescription'),
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Send code error:', error);
      toast({
        title: t('common.error'),
        description: t('login.invalidCodeDescription'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) return;

    setIsLoading(true);

    try {
      const response = await authAPI.verifyCode(phoneNumber, verificationCode, i18n.language);
      
      if (response.success && response.data) {
        // Store authentication tokens
        setAuthToken(response.data.token);
        setRefreshToken(response.data.refreshToken);
        
        toast({
          title: t('login.welcome'),
          description: t('login.loginSuccess'),
        });
        navigate('/dashboard');
      } else {
        toast({
          title: t('login.invalidCode'),
          description: response.message || t('login.invalidCodeDescription'),
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Verify code error:', error);
      toast({
        title: t('login.invalidCode'),
        description: t('login.invalidCodeDescription'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    {
      icon: Zap,
      title: t('login.benefits.instant', 'Instant Access'),
      description: t('login.benefits.instantDesc', 'Get started immediately with your business plan')
    },
    {
      icon: Users,
      title: t('login.benefits.community', 'Expert Community'),
      description: t('login.benefits.communityDesc', 'Join thousands of successful entrepreneurs')
    },
    {
      icon: TrendingUp,
      title: t('login.benefits.growth', 'Proven Results'),
      description: t('login.benefits.growthDesc', '96% of users see business growth within 30 days')
    },
    {
      icon: Clock,
      title: t('login.benefits.support', '24/7 Support'),
      description: t('login.benefits.supportDesc', 'Get help anytime via WhatsApp')
    }
  ];

  const handleSendCodeFromURL = async (phone: string) => {
    setIsLoading(true);
    
    try {
      const response = await authAPI.sendVerificationCode(phone, i18n.language);
      
      if (response.success) {
        toast({
          title: t('login.codeSent'),
          description: t('login.codeSentDescription', { phoneNumber: phone }),
        });
      } else {
        toast({
          title: t('common.error'),
          description: response.message || t('login.invalidCodeDescription'),
          variant: "destructive",
        });
        // If auto-send fails, go back to phone input step
        setStep('phone');
      }
    } catch (error) {
      console.error('Send code error:', error);
      toast({
        title: t('common.error'),
        description: t('login.invalidCodeDescription'),
        variant: "destructive",
      });
      // If auto-send fails, go back to phone input step
      setStep('phone');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const phoneFromUrl = searchParams.get('phoneNumber');
    if (phoneFromUrl) {
      setPhoneNumber(phoneFromUrl);
      setStep('verify');
      handleSendCodeFromURL(phoneFromUrl);
    }
  }, [searchParams, i18n.language, t, toast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft via-background to-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-4rem)]">
          
          {/* Left Side - Benefits */}
          <div className="hidden lg:block">
            <div className="max-w-lg">
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">Bizplan I.A</h1>
                    <p className="text-sm text-muted-foreground">
                      {t('login.tagline', 'AI-Powered Business Consulting')}
                    </p>
                  </div>
                </div>
                <h2 className="text-4xl font-bold text-foreground mb-4">
                  {t('login.welcomeTitle', 'Welcome to Your Business Success')}
                </h2>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  {t('login.welcomeDescription', 'Join thousands of entrepreneurs who have transformed their ideas into successful businesses with our AI-powered platform.')}
                </p>
              </div>

              {/* Benefits */}
              <div className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">
                        {benefit.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Trust Indicators */}
              <div className="mt-12 pt-8 border-t border-border">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium text-muted-foreground">
                      {t('login.trust.security', 'Bank-Level Security')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="text-sm font-medium text-muted-foreground">
                      {t('login.trust.guarantee', '7-Day Guarantee')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              {/* Mobile Header */}
              <div className="text-center mb-8 lg:hidden">
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-foreground">Bizplan I.A</h1>
                    <p className="text-sm text-muted-foreground">
                      {t('login.tagline', 'AI-Powered Business Consulting')}
                    </p>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  {t('login.welcomeBack')}
                </h2>
                <p className="text-muted-foreground">
                  {t('login.description')}
                </p>
              </div>

              <Card className="shadow-large border-0 bg-background/80 backdrop-blur-sm">
                <CardHeader className="space-y-1 pb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Lock className="w-5 h-5 text-primary" />
                    </div>
                    <CardTitle className="text-xl">
                      {step === 'phone' ? t('login.enterPhone') : t('login.verifyNumber')}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-base">
                    {step === 'phone' 
                      ? t('login.phoneDescription')
                      : t('login.codeDescription', { phoneNumber })
                    }
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {step === 'phone' ? (
                    <form onSubmit={handleSendCode} className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="phone" className="text-sm font-medium">
                          {t('login.phoneNumber')}
                        </Label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <Input
                            id="phone"
                            type="tel"
                            placeholder={t('login.phonePlaceholder')}
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            className="pl-12 h-12 text-base"
                            required
                          />
                        </div>
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold"
                        disabled={isLoading || !phoneNumber}
                      >
                        {isLoading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            {t('login.sending')}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {t('login.sendCode')}
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyCode} className="space-y-6">
                      <div className="space-y-3">
                        <Label htmlFor="code" className="text-sm font-medium">
                          {t('login.verificationCode')}
                        </Label>
                        <div className="relative">
                          <Shield className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <Input
                            id="code"
                            type={showPassword ? "text" : "password"}
                            placeholder={t('login.codePlaceholder')}
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            className="pl-12 pr-12 h-12 text-center text-lg tracking-widest font-mono"
                            maxLength={6}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      
                      <Button 
                        type="submit" 
                        className="w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold"
                        disabled={isLoading || !verificationCode}
                      >
                        {isLoading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            {t('login.verifying')}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            {t('login.verifySignIn')}
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                      
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full h-12"
                        onClick={() => setStep('phone')}
                        disabled={isLoading}
                      >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        {t('login.changePhone')}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>

              {/* Security Note */}
              <div className="text-center mt-6">
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Shield className="w-3 h-3" />
                  {t('login.securityNote')}
                </p>
              </div>

              {/* Back to Home */}
              <div className="text-center mt-6">
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/')}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t('login.backToHome')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;