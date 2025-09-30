import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ConfirmProvider } from "@/contexts/ConfirmContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AccessControlRoute from "@/components/AccessControlRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import Tickets from "./pages/tickets/Tickets";
import Inventory from "./pages/inventory/Inventory";
import Users from "./pages/users/Users";
import People from "./pages/people/People";
import Departments from "./pages/departments/Departments";
import Notifications from "./pages/notifications/Notifications";
import Login from "./pages/login/Login";
import NotFound from "./pages/notfound/NotFound";
import { MaterialLimpeza } from "./pages/warehouse";
import { MaterialExpediente } from "./pages/warehouse";
import Knowledge from "./pages/knowledge/knowledge";
import Requisitions from "./pages/requisitions/Requisitions";
import Settings from "./pages/settings/Settings";
import { ThemeProvider } from "./components/ThemeProvider"; // 1. Importe o novo componente
import { DashboardLayout } from "./components/DashboardLayout";
import ConfirmInitializer from "./components/ConfirmInitializer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* 2. Envolva a aplicação com o ThemeProvider */}
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <ConfirmProvider>
          <ConfirmInitializer />
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
            <Routes>
              {/* Suas rotas continuam aqui dentro... */}
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <AccessControlRoute accessType="dashboard">
                    <DashboardLayout>
                      <Dashboard />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <AccessControlRoute accessType="dashboard">
                    <DashboardLayout>
                      <Dashboard />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/tickets"
                element={
                  <ProtectedRoute requiredPermission="usuario">
                    <DashboardLayout>
                      <Tickets />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inventory"
                element={
                  <AccessControlRoute accessType="inventory">
                    <DashboardLayout>
                      <Inventory />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <AccessControlRoute accessType="users">
                    <DashboardLayout>
                      <Users />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/people"
                element={
                  <AccessControlRoute accessType="people">
                    <DashboardLayout>
                      <People />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/departments"
                element={
                  <ProtectedRoute requiredPermission="admin">
                    <DashboardLayout>
                      <Departments />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute requiredPermission="usuario">
                    <DashboardLayout>
                      <Notifications />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/warehouse/material-expediente"
                element={
                  <AccessControlRoute accessType="warehouse">
                    <DashboardLayout>
                      <MaterialExpediente />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/warehouse/material-limpeza"
                element={
                  <AccessControlRoute accessType="warehouse">
                    <DashboardLayout>
                      <MaterialLimpeza />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/knowledge"
                element={
                  <AccessControlRoute accessType="users">
                    <DashboardLayout>
                      <Knowledge />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/requisitions"
                element={
                  <AccessControlRoute accessType="requisitions">
                    <DashboardLayout>
                      <Requisitions />
                    </DashboardLayout>
                  </AccessControlRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute requiredPermission="sistema.configurar">
                    <DashboardLayout>
                      <Settings />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </AuthProvider>
          </BrowserRouter>
        </ConfirmProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
