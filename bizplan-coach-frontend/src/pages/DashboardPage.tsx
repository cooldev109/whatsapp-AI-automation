import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  MessageSquare, 
  CheckCircle, 
  Circle, 
  TrendingUp, 
  Target, 
  DollarSign, 
  Users, 
  FileText, 
  Scale,
  ExternalLink,
  Phone,
  Crown
} from "lucide-react";
import { dashboardAPI, isAuthenticated } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const DashboardPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load dashboard data from API
  useEffect(() => {
    const loadDashboard = async () => {
      // Only load dashboard if user is authenticated
      if (!isAuthenticated()) {
        return;
      }

      try {
        setLoading(true);
        const response = await dashboardAPI.getDashboard();
        
        if (response.success && response.data) {
          setDashboardData(response.data);
        } else {
          toast({
            title: t('common.error'),
            description: response.message || 'Failed to load dashboard data',
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('Dashboard load error:', error);
        toast({
          title: t('common.error'),
          description: 'Failed to load dashboard data',
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [t, toast]);

  // Update business plan step
  const handleStepUpdate = async (stepId: string, completed: boolean) => {
    // Only update if user is authenticated
    if (!isAuthenticated()) {
      return;
    }

    try {
      const response = await dashboardAPI.updateBusinessPlanStep(stepId, completed);
      
      if (response.success) {
        // Reload dashboard data
        const dashboardResponse = await dashboardAPI.getDashboard();
        if (dashboardResponse.success && dashboardResponse.data) {
          setDashboardData(dashboardResponse.data);
        }
        
        toast({
          title: t('common.success'),
          description: 'Business plan step updated successfully',
        });
      } else {
        toast({
          title: t('common.error'),
          description: response.message || 'Failed to update step',
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Step update error:', error);
      toast({
        title: t('common.error'),
        description: 'Failed to update step',
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">{t('common.error')}</p>
        </div>
      </div>
    );
  }

  const { user, businessPlan, recentMessages, stats } = dashboardData;

  // Icon mapping for business plan steps
  const iconMap = {
    'Target': Target,
    'TrendingUp': TrendingUp,
    'DollarSign': DollarSign,
    'Users': Users,
    'Scale': Scale
  };

  // Add icons to business plan steps
  const stepsWithIcons = businessPlan.steps.map((step: any) => ({
    ...step,
    icon: iconMap[step.icon as keyof typeof iconMap] || Target,
    name: t(`dashboard.businessPlan.steps.${step.id}`)
  }));

  const handleOpenWhatsApp = () => {
    const phoneNumber = import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER || "1234567890";
    const message = encodeURIComponent(t('dashboard.recentMessages.continueChat'));
    window.open(`https://wa.me/${phoneNumber}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {t('dashboard.welcomeBack', { name: user.name || 'Usuário' })}
              </h1>
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>{user.phoneNumber}</span>
                </div>
                <Badge variant="secondary" className="bg-primary text-primary-foreground">
                  {t('dashboard.plan', { plan: user.subscriptionStatus === 'pro' ? 'Pro' : 'Gratuito' })}
                </Badge>
              </div>
            </div>
            <div className="flex gap-2">
              {user.role === 'admin' && (
                <Button 
                  variant="outline"
                  onClick={() => navigate('/admin')}
                  className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
              <Button 
                onClick={handleOpenWhatsApp}
                className="bg-[#25D366] hover:bg-[#20BA5A] text-white font-semibold px-6 py-3"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                {t('dashboard.openWhatsApp')}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Business Plan Progress */}
          <div className="lg:col-span-2">
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  {t('dashboard.businessPlan.title')}
                </CardTitle>
                <CardDescription>
                  {t('dashboard.businessPlan.description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">{t('dashboard.businessPlan.overallProgress')}</span>
                    <span className="text-sm text-muted-foreground">{businessPlan.overallProgress}%</span>
                  </div>
                  <Progress value={businessPlan.overallProgress} className="h-3" />
                </div>

                <div className="grid gap-4">
                  {stepsWithIcons.map((step) => {
                    const IconComponent = step.icon;
                    return (
                      <div 
                        key={step.id}
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 hover:shadow-md cursor-pointer ${
                          step.completed 
                            ? 'bg-primary-soft border-primary/20' 
                            : 'bg-card border-border hover:border-primary/40'
                        }`}
                        onClick={() => handleStepUpdate(step.id, !step.completed)}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          step.completed ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}>
                          {step.completed ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <IconComponent className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-semibold ${step.completed ? 'text-primary' : 'text-foreground'}`}>
                            {step.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {step.completed ? t('dashboard.businessPlan.completed') : t('dashboard.businessPlan.inProgress')}
                          </p>
                        </div>
                        {step.completed && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary">
                            {t('dashboard.businessPlan.completed')}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* WhatsApp Messages Preview */}
          <div className="space-y-6">
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#25D366]" />
                  {t('dashboard.recentMessages.title')}
                </CardTitle>
                <CardDescription>
                  {t('dashboard.recentMessages.description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentMessages.map((message) => (
                  <div 
                    key={message.id}
                    className={`p-3 rounded-xl ${
                      message.type === 'ai' 
                        ? 'bg-primary-soft text-foreground' 
                        : 'bg-muted text-foreground ml-6'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs text-muted-foreground">
                        {message.type === 'ai' ? 'Consultor IA' : 'Você'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {message.timestamp}
                      </span>
                    </div>
                    <p className="text-sm">{message.preview}</p>
                  </div>
                ))}
                
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={handleOpenWhatsApp}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {t('dashboard.recentMessages.viewAll')}
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Messages this week</span>
                  <span className="font-semibold">24</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Plan completion</span>
                  <span className="font-semibold">{businessPlan.overallProgress}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Days active</span>
                  <span className="font-semibold">12</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;