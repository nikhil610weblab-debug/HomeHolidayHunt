"use client";

import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useAuthModal } from "@/lib/AuthModalContext";
import { ShieldIcon } from "@/lib/icons";
import AdminNav, { type AdminTab } from "./_components/AdminNav";
import EventsPanel from "./_components/EventsPanel";
import NominationsPanel from "./_components/NominationsPanel";
import UsersPanel from "./_components/UsersPanel";
import SponsorsPanel from "./_components/SponsorsPanel";
import YardSignPanel from "./_components/YardSignPanel";
import FulfillmentPanel from "./_components/FulfillmentPanel";
import AnalyticsPanel from "./_components/AnalyticsPanel";

export default function AdminPage() {
  const { user, token, isLoading, logout } = useAuth();
  const { openLogin } = useAuthModal();
  const [tab, setTab] = useState<AdminTab>("nominations");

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
            <ShieldIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-ink">Admin sign-in required</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            This area is restricted to Home Holiday Hunt administrators.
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

  if (user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-6">
        <div className="w-full max-w-sm rounded-2xl card-glass p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red/15 text-red">
            <ShieldIcon width={22} height={22} />
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-ink">Admins only</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            You&apos;re signed in as <span className="text-ink">{user.name}</span> (
            {user.role}). This dashboard is for admin accounts only.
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
            <h1 className="text-[26px] font-bold text-ink">Admin Dashboard</h1>
            <p className="mt-1 text-[13.5px] text-muted">Signed in as {user.name}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
          >
            Log out
          </button>
        </div>

        <AdminNav active={tab} onChange={setTab} />

        <div className="mt-6">
          {tab === "nominations" && <NominationsPanel token={token} />}
          {tab === "events" && <EventsPanel token={token} />}
          {tab === "users" && <UsersPanel token={token} />}
          {tab === "sponsors" && <SponsorsPanel token={token} />}
          {tab === "yard-signs" && <YardSignPanel token={token} />}
          {tab === "fulfillment" && <FulfillmentPanel token={token} />}
          {tab === "analytics" && <AnalyticsPanel token={token} />}
        </div>
      </div>
    </main>
  );
}
