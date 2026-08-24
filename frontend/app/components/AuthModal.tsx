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
import { useAuthModal, type AuthRole } from "@/lib/AuthModalContext";

const ROLES: { id: AuthRole; label: string; desc: string; icon: typeof UserIcon }[] = [
  {
    id: "viewer",
    label: "Viewer",
    desc: "Browse homes, plan tours, and leave messages",
    icon: UserIcon,
  },
  {
    id: "homeowner",
    label: "Homeowner",
    desc: "List your home and connect with visitors",
    icon: HouseIcon,
  },
  {
    id: "admin",
    label: "Admin",
    desc: "Moderate nominations and manage events",
    icon: ShieldIcon,
  },
];

export default function AuthModal() {
  const { isOpen, mode, role, close, setMode, setRole } = useAuthModal();
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onClick={close}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-8 w-full max-w-md rounded-2xl card-glass p-6 shadow-[0_30px_100px_rgba(0,0,0,0.55)]"
      >
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-muted-2 hover:bg-panel-2 hover:text-ink"
        >
          <CloseIcon width={16} height={16} />
        </button>

        <span className="flex h-10 w-10 items-center justify-center rounded-lg holiday-gradient text-white shadow-[0_0_14px_rgba(220,38,38,0.35)]">
          <HouseIcon width={19} height={19} />
        </span>

        <div className="mt-4 flex gap-1 rounded-lg border border-border bg-panel-2 p-1">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 rounded-md py-2 text-[13px] font-semibold transition ${
              mode === "login" ? "holiday-gradient text-white" : "text-muted hover:text-ink"
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-md py-2 text-[13px] font-semibold transition ${
              mode === "signup" ? "holiday-gradient text-white" : "text-muted hover:text-ink"
            }`}
          >
            Sign Up
          </button>
        </div>

        {mode === "login" ? (
          <>
            <h2 className="mt-5 text-[20px] font-bold text-ink">Welcome Back!</h2>
            <p className="mt-1 text-[13px] text-muted">
              Log in to continue your holiday adventure.
            </p>

            <label className="mt-5 block text-[12.5px] font-medium text-muted">
              Email or Phone
            </label>
            <input
              placeholder="Enter your email or phone"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"
              >
                <EyeIcon width={16} height={16} />
              </button>
            </div>

            <div className="mt-3.5 flex items-center justify-between text-[12.5px]">
              <label className="flex items-center gap-1.5 text-muted">
                <input type="checkbox" className="h-3.5 w-3.5 accent-green" />
                Remember me
              </label>
              <a href="#" className="font-medium text-green hover:underline">
                Forgot Password?
              </a>
            </div>

            <button className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110">
              Log In
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] text-muted-2">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-panel-2 py-2.5 text-[13.5px] font-medium text-ink hover:bg-panel">
              <GoogleIcon />
              Continue with Google
            </button>

            <p className="mt-4 text-center text-[12.5px] text-muted">
              New here?{" "}
              <button
                onClick={() => setMode("signup")}
                className="font-semibold text-green hover:underline"
              >
                Create an account
              </button>
            </p>
          </>
        ) : (
          <>
            <h2 className="mt-5 text-[20px] font-bold text-ink">Create Your Account</h2>
            <p className="mt-1 text-[13px] text-muted">
              Choose how you&apos;ll use Home Holiday Hunt.
            </p>

            <div className="mt-4 flex flex-col gap-2">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const isActive = role === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
                      isActive
                        ? "border-green bg-green/10"
                        : "border-border bg-panel-2 hover:border-white/20"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isActive ? "holiday-gradient text-white" : "holiday-gradient-soft text-gold"
                      }`}
                    >
                      <Icon width={17} height={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold text-ink">
                        Sign up as {r.label}
                      </span>
                      <span className="block text-[12px] text-muted">{r.desc}</span>
                    </span>
                    <span
                      className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                        isActive ? "border-green bg-green" : "border-border"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Full Name</label>
            <input
              placeholder="Enter your name"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Email or Phone
            </label>
            <input
              placeholder="Enter your email or phone"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Create a password"
                className="w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"
              >
                <EyeIcon width={16} height={16} />
              </button>
            </div>

            <button className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110">
              Sign Up as {ROLES.find((r) => r.id === role)?.label}
            </button>

            <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted-2">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </p>

            <p className="mt-3 text-center text-[12.5px] text-muted">
              Already have an account?{" "}
              <button
                onClick={() => setMode("login")}
                className="font-semibold text-green hover:underline"
              >
                Log in
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
