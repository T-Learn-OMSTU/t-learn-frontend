import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { VerifyPage } from "./pages/VerifyPage";
import { LearningPage } from "./pages/LearningPage";
import { StatisticsPage } from "./pages/StatisticsPage";
import { SettingsPage } from "./pages/SettingsPage";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("tlearn-access-token");
  const demoSession = localStorage.getItem("tlearn-demo-session") === "true";
  const expiresAt = Number(localStorage.getItem("tlearn-token-expires-at") || 0);
  const tokenIsValid = Boolean(token) && (!expiresAt || Date.now() < expiresAt);
  return tokenIsValid || demoSession ? children : <Navigate to="/login" replace />;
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
