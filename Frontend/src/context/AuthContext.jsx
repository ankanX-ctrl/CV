import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { fetchCsrfToken, registerUnauthorizedHandler } from "@/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiUsage, setAiUsage] = useState(null);

  const refreshUser = useCallback(async () => {
    const data = await userService.getCurrentUser();
    setUser(data.user || null);
    return data.user || null;
  }, []);

  const refreshAIUsage = useCallback(async () => {
    try {
      const data = await userService.getAIUsage();
      setAiUsage(data.aiUsage || null);
      return data.aiUsage || null;
    } catch {
      return null;
    }
  }, []);

  // Boot sequence: check session via HttpOnly cookie + prime CSRF token in memory
  useEffect(() => {
    let active = true;

    registerUnauthorizedHandler(() => {
      if (active) {
        setUser(null);
        setAiUsage(null);
      }
    });

    async function init() {
      try {
        await fetchCsrfToken().catch(() => null);
        const data = await userService.getCurrentUser();
        if (active && data?.user) {
          setUser(data.user);
          // Re-fetch CSRF token bound to authenticated session cookie if needed
          await fetchCsrfToken(true).catch(() => null);
          userService
            .getAIUsage()
            .then((res) => {
              if (active) setAiUsage(res.aiUsage || null);
            })
            .catch(() => null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
      registerUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    // Fetch complete user profile (includes avatar & authProvider)
    try {
      const me = await userService.getCurrentUser();
      setUser(me.user || data.user);
    } catch {
      setUser(data.user);
    }
    refreshAIUsage();
    return data;
  }, [refreshAIUsage]);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    try {
      const me = await userService.getCurrentUser();
      setUser(me.user || data.user);
    } catch {
      setUser(data.user);
    }
    refreshAIUsage();
    return data;
  }, [refreshAIUsage]);

  const googleLogin = useCallback(async (credential) => {
    const data = await authService.googleLogin(credential);
    try {
      const me = await userService.getCurrentUser();
      setUser(me.user || data.user);
    } catch {
      setUser(data.user);
    }
    refreshAIUsage();
    return data;
  }, [refreshAIUsage]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setAiUsage(null);
    }
  }, []);

  const updateUserAvatar = useCallback((avatarUrl) => {
    setUser((prev) => (prev ? { ...prev, avatar: avatarUrl } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        aiUsage,
        login,
        register,
        googleLogin,
        logout,
        refreshUser,
        refreshAIUsage,
        updateUserAvatar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
