import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { AUTH_STORAGE_KEY, getStoredSession } from '../services/api.js';
import { loginRequest, registerRequest } from '../services/authService.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession);
  const toast = useToast();

  const save = useCallback((data) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
    setSession(data);
  }, []);

  const login = useCallback(async (form) => save(await loginRequest(form)), [save]);
  const register = useCallback(async (form) => save(await registerRequest(form)), [save]);
  const updateUser = useCallback((updates) => {
    if (!session) return;
    const nextSession = { ...session, user: { ...session.user, ...updates } };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }, [session]);
  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  }, []);

  // Auto sign-out when the access token expires
  useEffect(() => {
    if (!session?.expiresAt) return;
    const ms = session.expiresAt - Date.now();
    const t = setTimeout(logout, Math.max(ms, 0));
    return () => clearTimeout(t);
  }, [session, logout]);

  // Auto sign-out and redirect to login when an API returns 401 (missing/invalid token)
  useEffect(() => {
    const handleUnauthorized = () => {
      setSession(null);
      toast?.error('Session expired or invalid. Please log in again.');
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [toast]);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user,
        token: session?.token,
        isAuth: !!session?.token,
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
