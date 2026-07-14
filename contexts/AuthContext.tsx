import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as SecureStore from "expo-secure-store";
import { authService, LoginPayload, RegisterPayload, GoogleLoginPayload } from "../services/auth";
import { profileService } from "../services/profile";
import { registerForPushNotificationsAsync } from "../services/notifications";

// ─── Types ─────────────────────────────────────────────────────────────────
export interface UserData {
  id: number;
  name: string;
  email: string;
  role: "student" | "lecturer";
  phone: string | null;
  avatar_url: string | null;
  initials: string;
  student?: {
    id: number;
    nim: string;
    semester: number | null;
    department: string;
    faculty: string;
  };
  lecturer?: {
    id: number;
    nidn: string;
    department: string;
    faculty: string;
    specialization: string | null;
  };
}

interface AuthContextType {
  user: UserData | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: "student" | "lecturer" | null;
  login: (data: LoginPayload) => Promise<{ user: UserData }>;
  register: (data: RegisterPayload) => Promise<{ needs_onboarding: boolean }>;
  googleLogin: (data: GoogleLoginPayload) => Promise<{ needs_onboarding: boolean }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (user: UserData) => void;
}

// ─── Context ───────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  role: null,
  login: async () => ({ user: {} as any }),
  register: async () => ({ needs_onboarding: true }),
  googleLogin: async () => ({ needs_onboarding: true }),
  logout: async () => {},
  refreshUser: async () => {},
  updateUser: () => {},
});

// ─── Provider ──────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check stored token on app start
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const registerPushToken = async () => {
    try {
      const pushToken = await registerForPushNotificationsAsync();
      if (pushToken) {
        await profileService.savePushToken(pushToken);
      }
    } catch (e) {
      console.log('Push token registration failed', e);
    }
  };

  const loadStoredAuth = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync("auth_token");
      const storedUser = await SecureStore.getItemAsync("user_data");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));

        // Verify token is still valid by fetching user
        try {
          const response = await authService.getUser();
          const freshUser = response.data.data.user;
          setUser(freshUser);
          await SecureStore.setItemAsync("user_data", JSON.stringify(freshUser));
          
          // Register push token
          registerPushToken();
        } catch {
          // Token expired — clear auth
          await clearAuth();
        }
      }
    } catch {
      // SecureStore error
    } finally {
      setIsLoading(false);
    }
  };

  const saveAuth = async (newToken: string, newUser: UserData) => {
    setToken(newToken);
    setUser(newUser);
    await SecureStore.setItemAsync("auth_token", newToken);
    await SecureStore.setItemAsync("user_data", JSON.stringify(newUser));
    
    // Register push token
    registerPushToken();
  };

  const clearAuth = async () => {
    setToken(null);
    setUser(null);
    try {
      await SecureStore.deleteItemAsync("auth_token");
      await SecureStore.deleteItemAsync("user_data");
    } catch {}
  };

  const login = useCallback(async (data: LoginPayload) => {
    const response = await authService.login(data);
    const { token: newToken, user: newUser } = response.data.data;
    await saveAuth(newToken, newUser);
    return { user: newUser };
  }, []);

  const register = useCallback(async (data: RegisterPayload) => {
    const response = await authService.register(data);
    const { token: newToken, user: newUser, needs_onboarding } = response.data.data;
    await saveAuth(newToken, newUser);
    return { needs_onboarding };
  }, []);

  const googleLogin = useCallback(async (data: GoogleLoginPayload) => {
    const response = await authService.googleLogin(data);
    const { token: newToken, user: newUser, needs_onboarding } = response.data.data;
    await saveAuth(newToken, newUser);
    return { needs_onboarding };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Even if API call fails, clear local auth
    }
    await clearAuth();
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authService.getUser();
      const freshUser = response.data.data.user;
      setUser(freshUser);
      await SecureStore.setItemAsync("user_data", JSON.stringify(freshUser));
    } catch {}
  }, []);

  const updateUser = useCallback((updatedUser: UserData) => {
    setUser(updatedUser);
    SecureStore.setItemAsync("user_data", JSON.stringify(updatedUser)).catch(() => {});
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        role: user?.role ?? null,
        login,
        register,
        googleLogin,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────────
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
