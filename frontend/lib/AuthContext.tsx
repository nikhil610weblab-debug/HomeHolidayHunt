"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiError,
  ApiUser,
  googleAuthRequest,
  loginRequest,
  meRequest,
  registerRequest,
} from "./api";

const STORAGE_KEY = "hhh_auth_token";

type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  address?: string;
  role: "viewer" | "homeowner";
};

type AuthContextValue = {
  user: ApiUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  loginWithGoogle: (credential: string, role?: "viewer" | "homeowner") => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on first load
  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (!stored) {
      setIsLoading(false);
      return;
    }
    meRequest(stored)
      .then((res) => {
        setToken(stored);
        setUser(res.user);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const applySession = useCallback((nextToken: string, nextUser: ApiUser) => {
    localStorage.setItem(STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginRequest({ email, password });
      applySession(res.token, res.user);
    },
    [applySession]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await registerRequest(input);
      applySession(res.token, res.user);
    },
    [applySession]
  );

  const loginWithGoogle = useCallback(
    async (credential: string, role?: "viewer" | "homeowner") => {
      const res = await googleAuthRequest({ credential, role });
      applySession(res.token, res.user);
    },
    [applySession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isLoading, login, register, loginWithGoogle, logout }),
    [user, token, isLoading, login, register, loginWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

export { ApiError };