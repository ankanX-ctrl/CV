import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import AppLayout from "@/layouts/AppLayout";
import { GuestRoute, ProtectedRoute } from "@/routes/RouteGuards";

import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import ResumeEditorPage from "@/pages/resume/ResumeEditorPage";
import ResumePreviewPage from "@/pages/resume/ResumePreviewPage";
import TemplatesPage from "@/pages/templates/TemplatesPage";
import SettingsPage from "@/pages/settings/SettingsPage";
import NotFoundPage from "@/pages/NotFoundPage";

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        style: {
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: "13px",
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Marketing Page */}
                <Route path="/" element={<LandingPage />} />

                {/* Guest-Only Authentication Routes */}
                <Route element={<GuestRoute />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Password Reset Routes (accessible regardless of session) */}
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

                {/* Protected Workspace Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/templates" element={<TemplatesPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Route>

                  {/* Fullscreen Editor & Preview Routes */}
                  <Route path="/resumes/:id/edit" element={<ResumeEditorPage />} />
                  <Route path="/resumes/:id/preview" element={<ResumePreviewPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
              <ThemedToaster />
            </BrowserRouter>
          </AuthProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
