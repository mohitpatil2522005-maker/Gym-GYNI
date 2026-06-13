import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, ApiClientError } from "../api/client";
import type { HealthProfile, TdeeGoals, User } from "../types";

const TOKEN_KEY = "gym_gyni_token";

interface AuthContextValue {
  user: User | null;
  tdeeGoals: TdeeGoals | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    healthProfile: HealthProfile;
  }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateHealthProfile: (profile: Partial<HealthProfile>) => Promise<void>;
  updateProfileData: (payload: {
    name?: string;
    profilePicture?: string;
    healthProfile?: Partial<HealthProfile>;
  }) => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_KEY)
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tdeeGoals, setTdeeGoals] = useState<TdeeGoals | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const persistSession = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.getProfile(token);
      setUser(data.user);
      setTdeeGoals(data.tdeeGoals ?? null);
    } catch (err) {
      if (err instanceof ApiClientError && err.statusCode === 401) {
        logout();
      }
      throw err;
    }
  }, [token, logout]);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    refreshProfile()
      .catch(() => logout())
      .finally(() => setIsLoading(false));
  }, [token, refreshProfile, logout]);

  const login = useCallback(
    async (email: string, password: string) => {
      clearError();
      try {
        const data = await api.login(email, password);
        persistSession(data.token, data.user);
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Login failed. Please try again.";
        setError(message);
        throw err;
      }
    },
    [clearError, persistSession]
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      healthProfile: HealthProfile;
    }) => {
      clearError();
      try {
        const data = await api.signup(payload);
        persistSession(data.token, data.user);
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Signup failed. Please try again.";
        setError(message);
        throw err;
      }
    },
    [clearError, persistSession]
  );

  const updateHealthProfile = useCallback(
    async (profile: Partial<HealthProfile>) => {
      if (!token) return;
      clearError();
      try {
        const { user: updated } = await api.updateProfile(token, {
          healthProfile: profile,
        });
        setUser(updated);
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Failed to update profile.";
        setError(message);
        throw err;
      }
    },
    [token, clearError]
  );

  const updateProfileData = useCallback(
    async (payload: {
      name?: string;
      profilePicture?: string;
      healthProfile?: Partial<HealthProfile>;
    }) => {
      if (!token) return;
      clearError();
      try {
        const { user: updated } = await api.updateProfile(token, payload);
        setUser(updated);
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Failed to update profile.";
        setError(message);
        throw err;
      }
    },
    [token, clearError]
  );

  const value = useMemo(
    () => ({
      user,
      tdeeGoals,
      token,
      isLoading,
      isAuthenticated: !!token && !!user,
      login,
      signup,
      logout,
      refreshProfile,
      updateHealthProfile,
      updateProfileData,
      error,
      clearError,
    }),
    [
      user,
      tdeeGoals,
      token,
      isLoading,
      login,
      signup,
      logout,
      refreshProfile,
      updateHealthProfile,
      updateProfileData,
      error,
      clearError,
    ]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
