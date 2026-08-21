"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, authRequest, type AuthRole, type AuthUser } from "./auth";

type AuthSessionContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, role: AuthRole) => Promise<AuthUser>;
  signup: (name: string, email: string, password: string, confirmPassword: string, role: AuthRole) => Promise<AuthUser>;
  logout: () => void;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);
const TOKEN_KEY = "hhh_access_token";

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session expired");
        return response.json();
      })
      .then((data: { success: boolean; user: AuthUser }) => {
        setToken(storedToken);
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string, role: AuthRole) => {
    const data = await authRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    });

    if (!data.token || !data.user) throw new Error("Login response was incomplete.");
    persistSession(data.token, data.user);
    return data.user;
  }, [persistSession]);

  const signup = useCallback(async (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    role: AuthRole
  ) => {
    const data = await authRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, confirmPassword, role }),
    });

    if (!data.token || !data.user) throw new Error("Signup response was incomplete.");
    persistSession(data.token, data.user);
    return data.user;
  }, [persistSession]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, signup, logout }),
    [user, token, loading, login, signup, logout]
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) throw new Error("useAuthSession must be used within an AuthSessionProvider");
  return ctx;
}
