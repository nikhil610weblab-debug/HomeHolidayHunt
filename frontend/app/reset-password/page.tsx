"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { HouseIcon, EyeIcon, WarningIcon, CheckIcon } from "@/lib/icons";
import { resetPasswordRequest, ApiError } from "@/lib/api";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [showPw, setShowPw] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("This reset link is missing its token. Please use the link from your email.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPasswordRequest({ token, password, confirmPassword });
      setSuccess(true);
      // The backend already logged us in via the httpOnly cookie — a full
      // reload re-runs AuthContext's meRequest() and picks up the session.
      setTimeout(() => {
        window.location.href = "/";
      }, 1800);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-[1400px] justify-center px-6 py-16">
      <div className="w-full max-w-sm rounded-2xl card-glass p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg holiday-gradient text-white">
          <HouseIcon width={19} height={19} />
        </span>

        {success ? (
          <>
            <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-green/15 text-green">
              <CheckIcon width={22} height={22} />
            </span>
            <h1 className="mt-4 text-[20px] font-bold text-ink">Password updated</h1>
            <p className="mt-2 text-[13.5px] text-muted">Taking you home…</p>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="mt-5 text-[20px] font-bold text-ink">Set a new password</h1>
            <p className="mt-1 text-[13px] text-muted">
              Choose a new password for your account.
            </p>

            {!token && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
                <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
                <span>
                  This link is missing a token. Please open the link from your email again, or{" "}
                  <Link href="/forgot-password" className="underline">
                    request a new one
                  </Link>
                  .
                </span>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
                <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="mt-5 block text-[12.5px] font-medium text-muted">New password</label>
            <div className="relative mt-1.5">
              <input
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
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

            <label className="mt-4 block text-[12.5px] font-medium text-muted">Confirm password</label>
            <input
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <button
              type="submit"
              disabled={isSubmitting || !token}
              className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// useSearchParams() requires a Suspense boundary in the App Router.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}