"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type AuthMode = "login" | "signup";
export type AuthRole = "viewer" | "homeowner" | "admin";

type AuthModalState = {
  isOpen: boolean;
  mode: AuthMode;
  role: AuthRole;
};

type AuthModalContextValue = AuthModalState & {
  openLogin: () => void;
  openSignup: (role?: AuthRole) => void;
  close: () => void;
  setMode: (mode: AuthMode) => void;
  setRole: (role: AuthRole) => void;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthModalState>({
    isOpen: false,
    mode: "login",
    role: "viewer",
  });

  const openLogin = useCallback(() => {
    setState((s) => ({ ...s, isOpen: true, mode: "login" }));
  }, []);

  const openSignup = useCallback((role: AuthRole = "viewer") => {
    setState((s) => ({ ...s, isOpen: true, mode: "signup", role }));
  }, []);

  const close = useCallback(() => {
    setState((s) => ({ ...s, isOpen: false }));
  }, []);

  const setMode = useCallback((mode: AuthMode) => {
    setState((s) => ({ ...s, mode }));
  }, []);

  const setRole = useCallback((role: AuthRole) => {
    setState((s) => ({ ...s, role }));
  }, []);

  const value = useMemo(
    () => ({ ...state, openLogin, openSignup, close, setMode, setRole }),
    [state, openLogin, openSignup, close, setMode, setRole]
  );

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used within an AuthModalProvider");
  }
  return ctx;
}
