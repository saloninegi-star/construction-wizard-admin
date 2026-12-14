import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loginRequest, registerRequest } from '../services/authService.js';

const AuthContext = createContext(null);
const KEY = 'cw_auth';

function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.expiresAt && Date.now() > s.expiresAt) {   // token already expired
      localStorage.removeItem(KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const save = (data) => {
    localStorage.setItem(KEY, JSON.stringify(data));
    setSession(data);
  };

  const login = useCallback(async (form) => save(await loginRequest(form)), []);
  const register = useCallback(async (form) => save(await registerRequest(form)), []);
  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
  }, []);

  // Auto sign-out when the access token expires
  useEffect(() => {
    if (!session?.expiresAt) return;
    const ms = session.expiresAt - Date.now();
    const t = setTimeout(logout, Math.max(ms, 0));
    return () => clearTimeout(t);
  }, [session, logout]);

  return (
    <AuthContext.Provider
      value={{ user: session?.user, token: session?.token, isAuth: !!session, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);