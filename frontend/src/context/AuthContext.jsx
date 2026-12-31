import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '@/api/axiosInstance';
import { login as loginService, logout as logoutService } from '@/services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const clearSession = useCallback(() => {
    logoutService();
    setUser(null);
  }, []);

  useEffect(() => {
    // Register global 401 handler to clear in-memory session when a token expires or is revoked
    setUnauthorizedHandler(clearSession);
    setIsInitializing(false);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    setIsLoggingIn(true);
    try {
      const authenticatedUser = await loginService(credentials);
      setUser(authenticatedUser);
      return authenticatedUser;
    } finally {
      setIsLoggingIn(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const hasRole = useCallback(
    (allowedRoles) => {
      if (!user?.role) return false;
      if (!Array.isArray(allowedRoles)) return user.role === allowedRoles;
      return allowedRoles.includes(user.role);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(user),
      isInitializing,
      isLoggingIn,
      login,
      logout,
      hasRole,
    }),
    [user, isInitializing, isLoggingIn, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
