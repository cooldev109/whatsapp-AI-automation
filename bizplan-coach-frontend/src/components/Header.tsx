import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { 
  Lightbulb, 
  Menu, 
  X, 
  ChevronDown, 
  Phone, 
  Mail, 
  MessageSquare,
  Target,
  TrendingUp,
  Shield
} from 'lucide-react';

export const Header = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  const navigationItems = [
    { label: t('navigation.features', 'Features'), href: '#como-funciona' },
    { label: t('navigation.why', 'Why Choose Us'), href: '#por-que' },
    { label: t('navigation.testimonials', 'Testimonials'), href: '#depoimentos' },
    { label: t('navigation.pricing', 'Pricing'), href: '#precos' },
  ];

  return (
    <>
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground py-2">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Phone className="w-3 h-3" />
                <span>+55 (11) 99999-9999</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3 h-3" />
                <span>contato@bizplan-ia.com</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-2">
                <MessageSquare className="w-3 h-3" />
                <span>{t('navigation.support', '24/7 Support')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-background/95 backdrop-blur-md border-b shadow-sm' 
          : 'bg-background'
      }`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Bizplan I.A</h1>
                <p className="text-xs text-muted-foreground -mt-1">
                  {t('navigation.tagline', 'AI Business Consulting')}
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {navigationItems.map((item) => (
                <button
                  key={item.href}
                  onClick={() => scrollToSection(item.href.slice(1))}
                  className="text-muted-foreground hover:text-foreground transition-colors font-medium"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Desktop CTA Buttons */}
            <div className="hidden lg:flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/login')}
                className="font-medium"
              >
                {t('navigation.signIn')}
              </Button>
              <Button 
                onClick={() => navigate('/checkout')}
                className="bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
              >
                {t('navigation.getStarted')}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t bg-background/95 backdrop-blur-md">
            <div className="container mx-auto px-4 py-4">
              <nav className="flex flex-col gap-4">
                {navigationItems.map((item) => (
                  <button
                    key={item.href}
                    onClick={() => scrollToSection(item.href.slice(1))}
                    className="text-left text-muted-foreground hover:text-foreground transition-colors font-medium py-2"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="border-t pt-4 mt-4">
                  <Button 
                    variant="ghost" 
                    onClick={() => navigate('/login')}
                    className="w-full justify-start font-medium"
                  >
                    {t('navigation.signIn')}
                  </Button>
                  <Button 
                    onClick={() => navigate('/checkout')}
                    className="w-full mt-2 bg-primary hover:bg-primary-hover text-primary-foreground font-medium"
                  >
                    {t('navigation.getStarted')}
                  </Button>
                </div>
              </nav>
            </div>
          </div>
        )}
      </header>
    </>
  );
}; 