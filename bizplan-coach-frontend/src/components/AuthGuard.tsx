import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, isAuthenticated } from '@/services/api';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export const AuthGuard = ({ children, requireAuth = true }: AuthGuardProps) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      if (!requireAuth) {
        setIsAuthorized(true);
        setIsLoading(false);
        return;
      }

      if (!isAuthenticated()) {
        navigate('/login');
        return;
      }

      try {
        // Verify token is still valid
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          setIsAuthorized(true);
        } else {
          navigate('/login');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        navigate('/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [navigate, requireAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft to-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}; 