import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TestimonialsSection, defaultTestimonials } from "@/components/testimonials";
import { testimonialsPtBr } from "@/i18n/locales/testimonials-pt-BR";
import { 
  MessageSquare, 
  TrendingUp, 
  BarChart3, 
  Users, 
  CheckCircle, 
  Star,
  ArrowRight,
  Target,
  DollarSign,
  Lightbulb,
  Shield,
  Zap
} from "lucide-react";
import heroImage from "@/assets/hero-business.jpg";
import { getVariantFromURL } from "@/utils/abTest";
import { StickyCTA } from "@/components/StickyCTA";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  HeroSection,
  ComoFuncionaSection,
  PorQueSection,
  DepoimentosSection,
  DemoSection,
  PrecosSection,
  Depoimentos2Section,
  GarantiaSection,
  FechamentoSection
} from "@/components/sections";

const Index = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const variant = getVariantFromURL();

  const features = [
    {
      icon: Target,
      title: t('features.businessPlan.title'),
      description: t('features.businessPlan.description')
    },
    {
      icon: MessageSquare,
      title: t('features.whatsappSupport.title'),
      description: t('features.whatsappSupport.description')
    },
    {
      icon: BarChart3,
      title: t('features.financeMarketing.title'),
      description: t('features.financeMarketing.description')
    }
  ];

  const testimonials = i18n.language === 'pt-BR' ? testimonialsPtBr : defaultTestimonials;

  return (
    <div className="min-h-screen bg-background">
      {/* Professional Header */}
      <Header />

      {/* Enhanced Landing Page Sections */}
      <HeroSection variant={variant} />
      <ComoFuncionaSection />
      <PorQueSection />
      <DepoimentosSection />
      <DemoSection />
      <PrecosSection />
      <Depoimentos2Section />
      <GarantiaSection />
      <FechamentoSection />

      {/* Sticky Mobile CTA */}
      <StickyCTA variant={variant} />

      {/* Professional Footer */}
      <Footer />
    </div>
  );
};

export default Index;
