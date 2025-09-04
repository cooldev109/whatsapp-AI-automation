import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, isAuthenticated } from '@/services/api';
import { toast } from 'sonner';

interface AdminGuardProps {
  children: React.ReactNode;
}

export const AdminGuard = ({ children }: AdminGuardProps) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAdminAuth = async () => {
      if (!isAuthenticated()) {
        console.log('User not authenticated, redirecting to login');
        toast.error('Faça login para acessar esta área.');
        navigate('/login');
        return;
      }

      try {
        // Verify token is still valid and user is admin
        const response = await authAPI.getCurrentUser();
        if (response.success && response.data?.user?.role === 'admin') {
          setIsAuthorized(true);
        } else {
          // User is authenticated but not admin - redirect to dashboard
          console.log('Access denied: User is not admin, redirecting to dashboard');
          toast.error('Acesso negado. Apenas administradores podem acessar esta área.');
          navigate('/dashboard');
          return;
        }
      } catch (error) {
        console.error('Admin auth check failed:', error);
        // On error, redirect to dashboard instead of login
        toast.error('Erro ao verificar permissões. Redirecionando para o dashboard.');
        navigate('/dashboard');
        return;
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminAuth();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}; 