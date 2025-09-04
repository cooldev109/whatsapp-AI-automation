import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { businessPlanAPI } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const BusinessPlanPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [businessPlan, setBusinessPlan] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBusinessPlan();
  }, []);

  const loadBusinessPlan = async () => {
    try {
      setLoading(true);
      const [planResponse, progressResponse] = await Promise.all([
        businessPlanAPI.getBusinessPlan(),
        businessPlanAPI.getBusinessPlanProgress()
      ]);

      if (planResponse.success && planResponse.data) {
        setBusinessPlan(planResponse.data.businessPlan);
      }

      if (progressResponse.success && progressResponse.data) {
        setProgress(progressResponse.data);
      }
    } catch (error) {
      console.error('Business plan load error:', error);
      toast({
        title: t('common.error'),
        description: 'Failed to load business plan data',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateCompletePlan = async () => {
    try {
      const response = await businessPlanAPI.generateCompletePlan();
      
      if (response.success) {
        toast({
          title: t('common.success'),
          description: 'Business plan generated successfully',
        });
      } else {
        toast({
          title: t('common.error'),
          description: response.message || 'Failed to generate business plan',
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Generate plan error:', error);
      toast({
        title: t('common.error'),
        description: 'Failed to generate business plan',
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Business Plan Builder</h1>
          <p className="text-gray-600">Create and manage your comprehensive business plan</p>
        </div>

        {progress && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Progress Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Progress value={progress.progress} className="flex-1" />
                  <Badge variant={progress.status === 'completed' ? 'default' : 'secondary'}>
                    {progress.progress}% Complete
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Idea</CardTitle>
              <CardDescription>Define your core business concept</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateIdeaStep({ businessIdea: 'Test idea' })}
                className="w-full"
              >
                Update Idea Step
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Market Research</CardTitle>
              <CardDescription>Analyze your market and competitors</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateMarketStep({ industry: 'Technology' })}
                className="w-full"
              >
                Update Market Step
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Financial Planning</CardTitle>
              <CardDescription>Plan your financial projections</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateFinanceStep({ startupCosts: '50000' })}
                className="w-full"
              >
                Update Finance Step
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Marketing Strategy</CardTitle>
              <CardDescription>Develop your marketing approach</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateMarketingStep({ channels: 'Social Media' })}
                className="w-full"
              >
                Update Marketing Step
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Human Resources</CardTitle>
              <CardDescription>Plan your team structure</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateHRStep({ teamSize: '5' })}
                className="w-full"
              >
                Update HR Step
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Legal Structure</CardTitle>
              <CardDescription>Define your legal requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => businessPlanAPI.updateLegalStep({ businessType: 'LLC' })}
                className="w-full"
              >
                Update Legal Step
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex gap-4">
          <Button onClick={generateCompletePlan} className="flex items-center gap-2">
            Generate Complete Plan
          </Button>
          <Button 
            variant="outline" 
            onClick={() => businessPlanAPI.deleteBusinessPlan()}
          >
            Delete Plan
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BusinessPlanPage; 