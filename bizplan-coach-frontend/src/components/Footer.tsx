import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Lightbulb, 
  Phone, 
  Mail, 
  MapPin, 
  MessageSquare,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  ArrowRight,
  Shield,
  CreditCard,
  CheckCircle,
  Clock,
  Users,
  TrendingUp
} from 'lucide-react';

export const Footer = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const footerLinks = {
    product: [
      { label: t('footer.product.features', 'Features'), href: '#como-funciona' },
      { label: t('footer.product.pricing', 'Pricing'), href: '#precos' },
      { label: t('footer.product.demo', 'Demo'), href: '#demo' },
      { label: t('footer.product.guarantee', 'Guarantee'), href: '#garantia' },
    ],
    company: [
      { label: t('footer.company.about', 'About Us'), href: '/about' },
      { label: t('footer.company.contact', 'Contact'), href: '/contact' },
      { label: t('footer.company.careers', 'Careers'), href: '/careers' },
      { label: t('footer.company.press', 'Press'), href: '/press' },
    ],
    support: [
      { label: t('footer.support.help', 'Help Center'), href: '/help' },
      { label: t('footer.support.docs', 'Documentation'), href: '/docs' },
      { label: t('footer.support.community', 'Community'), href: '/community' },
      { label: t('footer.support.status', 'Status'), href: '/status' },
    ],
    legal: [
      { label: t('footer.legal.privacy', 'Privacy Policy'), href: '/privacy' },
      { label: t('footer.legal.terms', 'Terms of Service'), href: '/terms' },
      { label: t('footer.legal.cookies', 'Cookie Policy'), href: '/cookies' },
      { label: t('footer.legal.gdpr', 'GDPR'), href: '/gdpr' },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Youtube, href: '#', label: 'YouTube' },
  ];

  const trustSeals = [
    { icon: Shield, text: t('footer.trust.security', 'Bank-Level Security') },
    { icon: CreditCard, text: t('footer.trust.payment', 'Secure Payments') },
    { icon: CheckCircle, text: t('footer.trust.guarantee', '7-Day Guarantee') },
    { icon: Clock, text: t('footer.trust.support', '24/7 Support') },
  ];

  const stats = [
    { number: '2000+', label: t('footer.stats.plans', 'Business Plans Created'), icon: Users },
    { number: '96%', label: t('footer.stats.satisfaction', 'Customer Satisfaction'), icon: CheckCircle },
    { number: '24/7', label: t('footer.stats.support', 'Support Available'), icon: Clock },
    { number: '15+', label: t('footer.stats.states', 'Brazilian States'), icon: TrendingUp },
  ];

  return (
    <footer className="bg-muted/50 border-t">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">Bizplan I.A</h3>
                <p className="text-sm text-muted-foreground">
                  {t('footer.tagline', 'AI-Powered Business Consulting')}
                </p>
              </div>
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {t('footer.description', 'Transform your business ideas into reality with our AI-powered consulting platform. Get personalized business plans and 24/7 expert guidance via WhatsApp.')}
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="w-4 h-4" />
                <span>+55 (11) 99999-9999</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>contato@bizplan-ia.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>São Paulo, Brasil</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t('footer.product.title', 'Product')}
            </h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href.slice(1))}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t('footer.company.title', 'Company')}
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => navigate(link.href)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t('footer.support.title', 'Support')}
            </h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => navigate(link.href)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">
              {t('footer.legal.title', 'Legal')}
            </h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => navigate(link.href)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Stats Section */}
        <div className="border-t border-border mt-12 pt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <stat.icon className="w-6 h-6 text-primary mr-2" />
                  <div className="text-2xl font-bold text-foreground">
                    {stat.number}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Seals */}
        <div className="border-t border-border mt-8 pt-8">
          <div className="flex flex-wrap justify-center gap-6">
            {trustSeals.map((seal, index) => (
              <div key={index} className="flex items-center gap-2">
                <seal.icon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-muted-foreground">
                  {seal.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="border-t border-border mt-8 pt-8">
          <div className="max-w-md mx-auto text-center">
            <h4 className="font-semibold text-foreground mb-2">
              {t('footer.newsletter.title', 'Stay Updated')}
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              {t('footer.newsletter.description', 'Get the latest business insights and tips delivered to your inbox.')}
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={t('footer.newsletter.placeholder', 'Enter your email')}
                className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t bg-muted/30 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>© 2024 Bizplan I.A. {t('footer.rights', 'All rights reserved.')}</span>
              <span>•</span>
              <span>{t('footer.madeIn', 'Made in Brazil')}</span>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/checkout')}
                className="text-sm"
              >
                {t('footer.cta', 'Get Started Now')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}; 