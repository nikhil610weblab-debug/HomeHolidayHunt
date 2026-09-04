"use client";

import { useAuth } from "@/lib/AuthContext";
import { useAuthModal } from "@/lib/AuthModalContext";
import { HouseIcon } from "@/lib/icons";
import HomesPanel from "./components/HomesPanel";

export default function HomeownerPage() {
  const { user, token, isLoading, logout } = useAuth();
  const { openLogin } = useAuthModal();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg">
        <p className="text-[14px] text-muted">Loading…</p>
      </main>
    );
  }

  if (!user || !token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-6">
        <div className="w-full max-w-sm rounded-2xl card-glass p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-panel-2 text-muted">
            <HouseIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-ink">Homeowner sign-in required</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            Log in with your homeowner account to manage your listing.
          </p>
          <button
            onClick={openLogin}
            className="mt-5 w-full rounded-lg holiday-gradient py-2.5 text-[14px] font-semibold text-white"
          >
            Log In
          </button>
        </div>
      </main>
    );
  }

  if (user.role !== "homeowner" && user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-6">
        <div className="w-full max-w-sm rounded-2xl card-glass p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red/15 text-red">
            <HouseIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-ink">Homeowners only</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            You&apos;re signed in as <span className="text-ink">{user.name}</span> (
            {user.role}). This dashboard is for homeowner accounts only.
          </p>
          <button
            onClick={logout}
            className="mt-5 w-full rounded-lg border border-border py-2.5 text-[13.5px] font-medium text-ink hover:bg-panel"
          >
            Log out
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="holiday-page min-h-screen">
      <div className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[26px] font-bold text-ink">Homeowner Dashboard</h1>
            <p className="mt-1 text-[13.5px] text-muted">Signed in as {user.name}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
          >
            Log out
          </button>
        </div>

        <div className="mt-6">
          <HomesPanel token={token} />
        </div>
      </div>
    </main>
  );
}