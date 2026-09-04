"use client";

import { useState } from "react";
import Link from "next/link";
import { EyeIcon, HouseIcon, HeartIcon, WarningIcon } from "@/lib/icons";
import { useAuthModal } from "@/lib/AuthModalContext";
import { useAuth, ApiError } from "@/lib/AuthContext";
import { useGoogleSignIn } from "@/lib/useGoogleSignIn";

export default function LoginView() {
  const [showPw, setShowPw] = useState(false);
  const { openSignup } = useAuthModal();
  const { user, login, loginWithGoogle, logout } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { buttonRef, isConfigured } = useGoogleSignIn(async (credential) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginWithGoogle(credential);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Google sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.email || !form.password) {
      setError("Please enter your email/phone and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (user) {
    const isHomeowner = user.role === "homeowner" || user.role === "admin";

    return (
      <div className="mx-auto max-w-[1400px] px-6 py-10">
        <div className="mx-auto max-w-sm rounded-2xl card-glass p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg holiday-gradient text-white">
            <HouseIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-[20px] font-bold text-ink">Welcome, {user.name}!</h1>
          <p className="mt-1 text-[13px] text-muted">
            You&apos;re logged in as {user.email} ({user.role}).
          </p>

          {isHomeowner && (
            <Link
              href="/homeowner"
              className="mt-5 block w-full rounded-lg holiday-gradient px-4 py-2.5 text-[13.5px] font-semibold text-white hover:brightness-110"
            >
              Go to your Homeowner Dashboard
            </Link>
          )}

          <button
            onClick={logout}
            className={`w-full rounded-lg border border-border px-4 py-2.5 text-[13.5px] font-medium text-ink hover:bg-panel ${isHomeowner ? "mt-2.5" : "mt-5"
              }`}
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Left: welcome copy */}
        <div>
          <h1 className="text-[28px] font-bold text-ink">Welcome Back!</h1>
          <p className="mt-1.5 text-[14px] text-muted">
            Log in to continue your holiday adventure.
          </p>

          <div className="mt-8 flex flex-col gap-5">
            <Feature
              icon={<HouseIcon width={18} height={18} />}
              title="Plan your tour"
              desc="Save and optimize your routes"
            />
            <Feature
              icon={<HeartIcon width={18} height={18} />}
              title="Rate & connect"
              desc="Leave messages and show appreciation"
            />
            <Feature
              icon={<WarningIcon width={18} height={18} />}
              title="Stay updated"
              desc="Get notified about new homes and events"
            />
          </div>

          <div className="mt-8 max-w-sm rounded-xl card-glass p-5">
            <p className="text-[14px] font-semibold text-ink">New here?</p>
            <p className="mt-1 text-[13px] text-muted">
              Sign up for free and start exploring!
            </p>
            <button
              onClick={() => openSignup()}
              className="mt-3 rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
            >
              Create an Account
            </button>
          </div>
        </div>

        {/* Right: login form */}
        <div className="flex items-start justify-center lg:justify-end">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm rounded-2xl card-glass p-6"
          >
            <h2 className="text-[20px] font-bold text-ink">Log In</h2>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
                <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="mt-5 block text-[12.5px] font-medium text-muted">
              Email or Phone
            </label>
            <input
              type="text"
              autoComplete="username"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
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
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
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
              <Link href="/forgot-password" className="font-medium text-green hover:underline">
                Forgot Password?
              </Link>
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

            {isConfigured ? (
              <div ref={buttonRef} className="flex w-full justify-center [&>div]:!w-full" />
            ) : (
              <button
                type="button"
                disabled
                title="Google sign-in isn't configured yet — set NEXT_PUBLIC_GOOGLE_CLIENT_ID"
                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border bg-panel-2 py-2.5 text-[13.5px] font-medium text-muted-2"
              >
                Continue with Google
              </button>
            )}

            <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted-2">
              By logging in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
        {icon}
      </span>
      <div>
        <p className="text-[13.5px] font-semibold text-ink">{title}</p>
        <p className="text-[12.5px] text-muted">{desc}</p>
      </div>
    </div>
  );
}