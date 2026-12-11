import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearSession, getGlobalTheme, getSessionUser, loginUser, registerUser, setSession,
} from '../utils/authUtils.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSessionUser());

  // Before sign-in there is no per-account preference yet, so use the shared theme.
  useEffect(() => {
    if (!user) document.documentElement.dataset.theme = getGlobalTheme();
  }, [user]);

  const register = useCallback(async (form) => {
    const created = await registerUser(form);
    setSession(created.id, form.remember !== false);
    setUser(created);
  }, []);
  const login = useCallback(async (form) => {
    const found = await loginUser(form);
    setSession(found.id, form.remember !== false);
    setUser(found);
  }, []);
  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, register, login, logout }), [user, register, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
