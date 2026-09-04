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
  logoutRequest,
  meRequest,
  registerRequest,
} from "./api";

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
  // Despite the name (kept so every existing `token={token}` / `createXRequest(token, ...)`
  // call site across the app keeps compiling unchanged), this now holds the
  // CSRF token, not a credential. The actual session lives in an httpOnly
  // cookie the browser manages — this value is safe to keep in JS memory.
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

  // Restore session on first load. No stored secret to read — the browser
  // already sent the httpOnly cookie automatically. We just ask the server
  // "who am I" and get the CSRF token back for future mutating requests.
  useEffect(() => {
    meRequest()
      .then((res) => {
        setUser(res.user);
        setToken(res.csrfToken);
      })
      .catch(() => {
        setUser(null);
        setToken(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const applySession = useCallback((csrfToken: string, nextUser: ApiUser) => {
    setToken(csrfToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginRequest({ email, password });
      applySession(res.csrfToken, res.user);
    },
    [applySession]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await registerRequest(input);
      applySession(res.csrfToken, res.user);
    },
    [applySession]
  );

  const loginWithGoogle = useCallback(
    async (credential: string, role?: "viewer" | "homeowner") => {
      const res = await googleAuthRequest({ credential, role });
      applySession(res.csrfToken, res.user);
    },
    [applySession]
  );

  const logout = useCallback(() => {
    if (token) {
      logoutRequest(token).catch(() => {});
    }
    setToken(null);
    setUser(null);
  }, [token]);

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