import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthGuard } from "@/components/AuthGuard";
import { AdminGuard } from "@/components/AdminGuard";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CheckoutPage from "./pages/CheckoutPage";
import DashboardPage from "./pages/DashboardPage";
import BusinessPlanPage from "./pages/BusinessPlanPage";
import AdminPage from "./pages/AdminPage";
import LoginPage from "./pages/LoginPage";
import SuccessPage from "./pages/SuccessPage";
import { initializeLanguage } from "@/utils/languageUtils";
import "./i18n";

const queryClient = new QueryClient();

// Initialize language on app startup
initializeLanguage();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <AuthGuard requireAuth={false}>
              <Index />
            </AuthGuard>
          } />
          <Route path="/checkout" element={
            <AuthGuard requireAuth={false}>
              <CheckoutPage />
            </AuthGuard>
          } />
          <Route path="/checkout/:phoneNumber" element={
            <AuthGuard requireAuth={false}>
              <CheckoutPage />
            </AuthGuard>
          } />
          <Route path="/dashboard" element={
            <AuthGuard requireAuth={true}>
              <DashboardPage />
            </AuthGuard>
          } />
          <Route path="/business-plan" element={
            <AuthGuard requireAuth={true}>
              <BusinessPlanPage />
            </AuthGuard>
          } />
          <Route path="/admin" element={
            <AdminGuard>
              <AdminPage />
            </AdminGuard>
          } />
          <Route path="/login" element={
            <AuthGuard requireAuth={false}>
              <LoginPage />
            </AuthGuard>
          } />
          <Route path="/success" element={
            <AuthGuard requireAuth={false}>
              <SuccessPage />
            </AuthGuard>
          } />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
