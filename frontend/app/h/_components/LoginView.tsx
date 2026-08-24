"use client";

import { useState } from "react";
import { EyeIcon, GoogleIcon, HouseIcon, HeartIcon, WarningIcon } from "@/lib/icons";
import { useAuthModal } from "@/lib/AuthModalContext";

export default function LoginView() {
  const [showPw, setShowPw] = useState(false);
  const { openSignup } = useAuthModal();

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
          <div className="w-full max-w-sm rounded-2xl card-glass p-6">
            <h2 className="text-[20px] font-bold text-ink">Log In</h2>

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

            <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted-2">
              By logging in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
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
