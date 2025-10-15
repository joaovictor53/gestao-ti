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
import Portaria from "./pages/portaria/Portaria";

import Notifications from "./pages/notifications/Notifications";
import Avisos from "./pages/bulletin/Avisos";
import Login from "./pages/login/Login";
import NotFound from "./pages/notfound/NotFound";
import { MaterialLimpeza } from "./pages/warehouse";
import { MaterialExpediente } from "./pages/warehouse";
import Knowledge from "./pages/knowledge/knowledge";
import Help from "./pages/help/Help";
import Requisitions from "./pages/requisitions/Requisitions";
import Settings from "./pages/settings/Settings";
import Reports from "./pages/reports/Reports";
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
                    <ProtectedRoute
                      allowedPermissions={[
                        "chamados.visualizar_todos",
                        "chamados.visualizar_proprios",
                      ]}
                    >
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
                  path="/portaria"
                  element={
                    <ProtectedRoute requiredPermission="portaria.visualizar">
                      <DashboardLayout>
                        <Portaria />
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
                    <AccessControlRoute accessType="knowledge">
                      <DashboardLayout>
                        <Knowledge />
                      </DashboardLayout>
                    </AccessControlRoute>
                  }
                />
                <Route
                  path="/help"
                  element={
                    <AccessControlRoute accessType="knowledge">
                      <DashboardLayout>
                        <Help />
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
                <Route
                  path="/reports"
                  element={
                    <AccessControlRoute accessType="reports">
                      <DashboardLayout>
                        <Reports />
                      </DashboardLayout>
                    </AccessControlRoute>
                  }
                />
                <Route
                  path="/bulletin"
                  element={
                    <ProtectedRoute requiredPermission="usuario">
                      <DashboardLayout>
                        <Avisos />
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
