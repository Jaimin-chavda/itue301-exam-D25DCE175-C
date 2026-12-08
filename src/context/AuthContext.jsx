import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot_auth';
const EMPTY_AUTH = { user: null, token: null, role: null };

const readAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? EMPTY_AUTH;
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

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);