"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
export type { AuthRole } from "./auth";
import type { AuthRole } from "./auth";

export type AuthMode = "login" | "signup";
export type AuthStep = "role" | "form";

type AuthModalState = {
  isOpen: boolean;
  mode: AuthMode;
  role: AuthRole | null;
  step: AuthStep;
};

type AuthModalContextValue = AuthModalState & {
  openLogin: () => void;
  openSignup: (role?: AuthRole) => void;
  chooseRole: (role: AuthRole) => void;
  backToRoleSelection: () => void;
  close: () => void;
  setMode: (mode: AuthMode) => void;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthModalState>({
    isOpen: false,
    mode: "login",
    role: null,
    step: "role",
  });

  const openLogin = useCallback(() => {
    setState({ isOpen: true, mode: "login", role: null, step: "role" });
  }, []);

  const openSignup = useCallback((role?: AuthRole) => {
    setState({
      isOpen: true,
      mode: "signup",
      role: role ?? null,
      step: role ? "form" : "role",
    });
  }, []);

  const chooseRole = useCallback((role: AuthRole) => {
    setState((s) => ({ ...s, role, step: "form" }));
  }, []);

  const backToRoleSelection = useCallback(() => {
    setState((s) => ({ ...s, role: null, step: "role" }));
  }, []);

  const close = useCallback(() => {
    setState((s) => ({ ...s, isOpen: false }));
  }, []);

  const setMode = useCallback((mode: AuthMode) => {
    setState((s) => ({ ...s, mode, role: null, step: "role" }));
  }, []);

  const value = useMemo(
    () => ({ ...state, openLogin, openSignup, chooseRole, backToRoleSelection, close, setMode }),
    [state, openLogin, openSignup, chooseRole, backToRoleSelection, close, setMode]
  );

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error("useAuthModal must be used within an AuthModalProvider");
  return ctx;
}
