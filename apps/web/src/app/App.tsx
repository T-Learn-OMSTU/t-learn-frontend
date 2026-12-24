import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { VerifyPage } from "@/features/auth/pages/VerifyPage";
import { isAuthStateAuthenticated, useAuthStore } from "@/features/auth/store/authStore";
import { LearningPage } from "@/features/learning/pages/LearningPage";
import { SettingsPage } from "@/features/settings/pages/SettingsPage";
import { StatisticsPage } from "@/features/statistics/pages/StatisticsPage";
import { AppLayout } from "@/shared/layout/AppLayout";

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((state) => isAuthStateAuthenticated(state));
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify" element={<VerifyPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/learn" replace />} />
        <Route path="/learn" element={<LearningPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/learn" replace />} />
    </Routes>
  );
}
