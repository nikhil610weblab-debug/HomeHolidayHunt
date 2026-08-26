"use client";

import { useEffect, useState } from "react";
import {
  CloseIcon,
  EyeIcon,
  HouseIcon,
  ShieldIcon,
  UserIcon,
  WarningIcon,
} from "@/lib/icons";
import { useAuthModal, type AuthRole } from "@/lib/AuthModalContext";
import { useAuth, ApiError } from "@/lib/AuthContext";
import { useGoogleSignIn } from "@/lib/useGoogleSignIn";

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

const emptyLogin = { email: "", password: "" };
const emptySignup = {
  name: "",
  email: "",
  phone: "",
  address: "",
  password: "",
  confirmPassword: "",
};

export default function AuthModal() {
  const { isOpen, mode, role, close, setMode, setRole } = useAuthModal();
  const { login, register, loginWithGoogle } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [signupForm, setSignupForm] = useState(emptySignup);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { buttonRef, isConfigured } = useGoogleSignIn(async (credential) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginWithGoogle(credential, role === "admin" ? "viewer" : role);
      close();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  });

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

  // Reset transient form state whenever the modal is (re)opened or the mode changes
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setLoginForm(emptyLogin);
    setSignupForm(emptySignup);
  }, [isOpen, mode]);

  if (!isOpen) return null;

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!loginForm.email || !loginForm.password) {
      setError("Please enter your email/phone and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(loginForm.email.trim(), loginForm.password);
      close();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!signupForm.name || !signupForm.email || !signupForm.password || !signupForm.confirmPassword) {
      setError("Please fill in your name, email, and password.");
      return;
    }

    if (signupForm.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (role === "admin") {
      setError("Admin accounts can't be self-registered. Please choose Viewer or Homeowner.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: signupForm.name.trim(),
        email: signupForm.email.trim(),
        password: signupForm.password,
        confirmPassword: signupForm.confirmPassword,
        phone: signupForm.phone.trim() || undefined,
        address: signupForm.address.trim() || undefined,
        role,
      });
      close();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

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

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
            <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
            <h2 className="mt-5 text-[20px] font-bold text-ink">Welcome Back!</h2>
            <p className="mt-1 text-[13px] text-muted">
              Log in to continue your holiday adventure.
            </p>

            <label className="mt-5 block text-[12.5px] font-medium text-muted">
              Email or Phone
            </label>
            <input
              type="text"
              autoComplete="username"
              value={loginForm.email}
              onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="Enter your email or phone"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                value={loginForm.password}
                onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Logging in…" : "Log In"}
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] text-muted-2">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <GoogleButtonSlot buttonRef={buttonRef} isConfigured={isConfigured} />

            <p className="mt-4 text-center text-[12.5px] text-muted">
              New here?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="font-semibold text-green hover:underline"
              >
                Create an account
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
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
                    type="button"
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
            {role === "admin" && (
              <p className="mt-2 text-[11.5px] text-amber-300/90">
                Admin accounts are granted by an existing admin, not through self sign-up — you can
                still fill this out, but the account will be created as a Viewer.
              </p>
            )}

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Full Name</label>
            <input
              autoComplete="name"
              value={signupForm.name}
              onChange={(e) => setSignupForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Enter your name"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Email or Phone
            </label>
            <input
              type="text"
              autoComplete="email"
              value={signupForm.email}
              onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="Enter your email or phone"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Phone Number <span className="text-muted-2 font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              autoComplete="tel"
              value={signupForm.phone}
              onChange={(e) => setSignupForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="e.g. (555) 123-4567"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Address <span className="text-muted-2 font-normal">(optional)</span>
            </label>
            <input
              autoComplete="street-address"
              value={signupForm.address}
              onChange={(e) => setSignupForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Street, city, state"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={signupForm.password}
                onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))}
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

            <label className="mt-4 block text-[12.5px] font-medium text-muted">
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <input
                type={showConfirmPw ? "text" : "password"}
                autoComplete="new-password"
                value={signupForm.confirmPassword}
                onChange={(e) =>
                  setSignupForm((f) => ({ ...f, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter your password"
                className={`w-full rounded-lg border bg-panel-2 px-3.5 py-2.5 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green ${
                  signupForm.confirmPassword && signupForm.confirmPassword !== signupForm.password
                    ? "border-red-500/50"
                    : "border-border"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"
              >
                <EyeIcon width={16} height={16} />
              </button>
            </div>
            {signupForm.confirmPassword && signupForm.confirmPassword !== signupForm.password && (
              <p className="mt-1.5 text-[11.5px] text-red-300">Passwords do not match.</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Creating account…"
                : `Sign Up as ${ROLES.find((r) => r.id === role)?.label}`}
            </button>

            <div className="my-4 flex items-center gap-3 text-[11px] text-muted-2">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <GoogleButtonSlot buttonRef={buttonRef} isConfigured={isConfigured} />

            <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted-2">
              By signing up, you agree to our Terms of Service and Privacy Policy.
            </p>

            <p className="mt-3 text-center text-[12.5px] text-muted">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-semibold text-green hover:underline"
              >
                Log in
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function GoogleButtonSlot({
  buttonRef,
  isConfigured,
}: {
  buttonRef: React.RefObject<HTMLDivElement | null>;
  isConfigured: boolean;
}) {
  if (!isConfigured) {
    return (
      <button
        type="button"
        disabled
        title="Google sign-in isn't configured yet — set NEXT_PUBLIC_GOOGLE_CLIENT_ID"
        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border bg-panel-2 py-2.5 text-[13.5px] font-medium text-muted-2"
      >
        Continue with Google
      </button>
    );
  }

  // Google's own rendered button is mounted into this div once the
  // Identity Services script finishes loading.
  return <div ref={buttonRef} className="flex w-full justify-center [&>div]:!w-full" />;
}