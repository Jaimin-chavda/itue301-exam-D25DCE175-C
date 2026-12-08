import { createContext, useContext, useEffect, useState } from 'react';
import { getMe } from '../api';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot_auth';
const EMPTY_AUTH = { user: null, token: null, role: null };

const readAuth = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed?.token || !parsed?.user?.role) return EMPTY_AUTH;
    return { user: parsed.user, token: parsed.token, role: parsed.user.role };
  } catch {
    return EMPTY_AUTH;
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);

  const login = ({ user, token }) => {
    const next = { user, token, role: user.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAuth(next);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(EMPTY_AUTH);
  };

  useEffect(() => {
    if (!auth.token) return;
    let active = true;

    getMe()
      .then(({ user }) => {
        if (!active || !user) return;
        const next = { user, token: auth.token, role: user.role };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setAuth(next);
      })
      .catch((err) => {
        if (active && err.status === 401) {
          localStorage.removeItem(STORAGE_KEY);
          setAuth(EMPTY_AUTH);
        }
      });

    return () => {
      active = false;
    };
  }, [auth.token]);

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
