import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { AuthProvider } from "./context/AuthContext";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupWizard } from "./pages/SignupWizard";
import { CustomFoodPage } from "./pages/CustomFoodPage";
import { ProgressPage } from "./pages/ProgressPage";
import { GroupsPage } from "./pages/GroupsPage";

import { ProfilePage } from "./pages/ProfilePage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupWizard />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/custom-food" element={<CustomFoodPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function syncThemeWithPreference() {
  const savedTheme = localStorage.getItem("theme"); // "dark" | "light" | null

  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
    return;
  }

  if (savedTheme === "light") {
    document.documentElement.classList.remove("dark");
    return;
  }

  // No saved theme: follow system preference
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (prefersDark) document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");
}

export default function App() {
  useEffect(() => {
    syncThemeWithPreference();

    const onStorage = (e: StorageEvent) => {
      if (e.key === "theme") syncThemeWithPreference();
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

