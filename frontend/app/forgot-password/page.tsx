"use client";

import { useState } from "react";
import Link from "next/link";
import { HouseIcon, MailIcon, WarningIcon, CheckIcon } from "@/lib/icons";
import { requestPasswordResetRequest, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      await requestPasswordResetRequest({ email: email.trim() });
      // Always show the same success state, whether or not the email
      // exists — the backend never reveals that, and neither should we.
      setSubmitted(true);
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

        {submitted ? (
          <>
            <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-green/15 text-green">
              <CheckIcon width={22} height={22} />
            </span>
            <h1 className="mt-4 text-[20px] font-bold text-ink">Check your email</h1>
            <p className="mt-2 text-[13.5px] text-muted">
              If an account exists for <span className="text-ink">{email.trim()}</span>, we've sent a
              password reset link. It expires in 1 hour.
            </p>
            <Link
              href="/"
              className="mt-6 block w-full rounded-lg border border-border py-2.5 text-center text-[13.5px] font-medium text-ink hover:bg-panel-2"
            >
              Back to home
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <h1 className="mt-5 text-[20px] font-bold text-ink">Forgot your password?</h1>
            <p className="mt-1 text-[13px] text-muted">
              Enter your email and we'll send you a link to reset it.
            </p>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
                <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="mt-5 block text-[12.5px] font-medium text-muted">Email</label>
            <div className="relative mt-1.5">
              <MailIcon
                width={15}
                height={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-2"
              />
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border bg-panel-2 py-2.5 pl-10 pr-3.5 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-lg holiday-gradient py-2.75 text-[14px] font-semibold text-white shadow-[0_0_16px_rgba(220,38,38,0.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending…" : "Send reset link"}
            </button>

            <p className="mt-4 text-center text-[12.5px] text-muted">
              Remembered it?{" "}
              <Link href="/h" className="font-medium text-green hover:underline">
                Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}