"use client";

import { useEffect, useState } from "react";
import {
  CloseIcon,
  EyeIcon,
  GoogleIcon,
  HouseIcon,
  ShieldIcon,
  UserIcon,
} from "@/lib/icons";
import { useAuthModal } from "@/lib/AuthModalContext";
import { useAuthSession } from "@/lib/AuthSessionContext";
import type { AuthRole } from "@/lib/auth";

const ROLES: { id: AuthRole; label: string; desc: string; icon: typeof UserIcon }[] = [
  { id: "viewer", label: "Viewer", desc: "Browse homes, plan tours, and leave messages", icon: UserIcon },
  { id: "homeowner", label: "Homeowner", desc: "List your home and connect with visitors", icon: HouseIcon },
  { id: "admin", label: "Admin", desc: "Moderate nominations and manage events", icon: ShieldIcon },
];

export default function AuthModal() {
  const { isOpen, mode, role, step, close, chooseRole, backToRoleSelection, setMode } = useAuthModal();
  const { login, signup } = useAuthSession();
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setShowPw(false);
      setShowConfirmPw(false);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const selectedRole = role ? ROLES.find((item) => item.id === role) : null;
  const SelectedRoleIcon = selectedRole?.icon;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!role) return;
    setError("");

    if (mode === "signup") {
      if (!name.trim()) return setError("Please enter your full name.");
      if (password.length < 8) return setError("Password must be at least 8 characters.");
      if (password !== confirmPassword) return setError("Passwords do not match.");
      if (role === "admin") return setError("Admin accounts are provisioned by the system. Please use Admin Login.");
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email.trim(), password, role);
      } else {
        await signup(name.trim(), email.trim(), password, confirmPassword, role);
      }
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete authentication.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onClick={close}>
      <div onClick={(e) => e.stopPropagation()} className="relative my-8 w-full max-w-md rounded-2xl card-glass p-6 shadow-[0_30px_100px_rgba(0,0,0,0.65)]">
        <button onClick={close} aria-label="Close" className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-2 hover:bg-panel-2 hover:text-ink">
          <CloseIcon width={16} height={16} />
        </button>

        <div className="flex items-center gap-3">
          {step === "form" && (
            <button onClick={backToRoleSelection} aria-label="Back" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-panel-2 hover:text-ink">
              <span className="text-base leading-none">←</span>
            </button>
          )}
          <span className="flex h-10 w-10 items-center justify-center rounded-lg holiday-gradient text-white shadow-[0_0_14px_rgba(220,38,38,0.35)]">
            <HouseIcon width={19} height={19} />
          </span>
        </div>

        {step === "role" ? (
          <>
            <h2 className="mt-5 text-[21px] font-bold text-ink">{mode === "login" ? "Login to Home Holiday Hunt" : "Create Your Account"}</h2>
            <p className="mt-1 text-[13px] text-muted">Choose your account type to continue.</p>

            <div className="mt-5 space-y-3">
              {ROLES.map((item) => {
                const Icon = item.icon;
                const disabled = mode === "signup" && item.id === "admin";
                return (
                  <button
                    key={item.id}
                    disabled={disabled}
                    onClick={() => chooseRole(item.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                      disabled ? "cursor-not-allowed border-border bg-panel-2/50 opacity-50" : "border-border bg-panel-2 hover:border-green hover:bg-green/10"
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl holiday-gradient-soft text-gold group-hover:holiday-gradient group-hover:text-white">
                      <Icon width={19} height={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-bold text-ink">{mode === "login" ? "Login as" : "Sign up as"} {item.label}</span>
                      <span className="mt-0.5 block text-[12px] text-muted">{disabled ? "Admin accounts are provisioned by the system" : item.desc}</span>
                    </span>
                    <span className="text-muted-2">›</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-center text-[12.5px] text-muted">
              {mode === "login" ? "New here?" : "Already have an account?"}{" "}
              <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="font-semibold text-green hover:underline">
                {mode === "login" ? "Create an account" : "Log in"}
              </button>
            </p>
          </>
        ) : (
          <>
            <div className="mt-5 flex items-center gap-2">
              {SelectedRoleIcon && <SelectedRoleIcon width={18} height={18} />}
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-green">{mode === "login" ? "Login" : "Signup"} as {selectedRole?.label}</span>
            </div>
            <h2 className="mt-2 text-[21px] font-bold text-ink">{mode === "login" ? "Welcome Back!" : "Create Your Account"}</h2>
            <p className="mt-1 text-[13px] text-muted">{mode === "login" ? "Enter your credentials to continue." : "Create your Home Holiday Hunt account."}</p>

            {mode === "signup" && (
              <>
                <label className="mt-5 block text-[12.5px] font-medium text-muted">Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" autoComplete="name" className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green" />
              </>
            )}

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter your email" autoComplete="email" className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green" />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Password</label>
            <div className="relative mt-1.5">
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPw ? "text" : "password"} placeholder={mode === "login" ? "Enter your password" : "Create a password (8+ characters)"} autoComplete={mode === "login" ? "current-password" : "new-password"} className="w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green" />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"><EyeIcon width={16} height={16} /></button>
            </div>

            {mode === "signup" && (
              <>
                <label className="mt-4 block text-[12.5px] font-medium text-muted">Confirm Password</label>
                <div className="relative mt-1.5">
                  <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type={showConfirmPw ? "text" : "password"} placeholder="Re-enter your password" autoComplete="new-password" className="w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green" />
                  <button type="button" onClick={() => setShowConfirmPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"><EyeIcon width={16} height={16} /></button>
                </div>
              </>
            )}

            {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-200">{error}</div>}

            <button onClick={submit} disabled={submitting} className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Please wait..." : mode === "login" ? `Login as ${selectedRole?.label}` : `Create ${selectedRole?.label} Account`}
            </button>

            {mode === "login" && (
              <>
                <div className="my-4 flex items-center gap-3 text-[11px] text-muted-2"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
                <button type="button" className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-panel-2 py-2.5 text-[13.5px] font-medium text-ink hover:bg-panel"><GoogleIcon />Continue with Google</button>
              </>
            )}

            <p className="mt-4 text-center text-[12.5px] text-muted">
              {mode === "login" ? "New here?" : "Already have an account?"}{" "}
              <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="font-semibold text-green hover:underline">{mode === "login" ? "Create an account" : "Log in"}</button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
