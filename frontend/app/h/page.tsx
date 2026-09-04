"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import HuntNav from "./_components/HuntNav";
import NearMeView from "./_components/NearMeView";
import MyTourView from "./_components/MyTourView";
import NominateView from "./_components/NominateView";
import LoginView from "./_components/LoginView";
import { trackScanRequest } from "@/lib/api";

export type HuntTab = "near-me" | "my-tour" | "nominate" | "login";

const VALID_TABS: HuntTab[] = ["near-me", "my-tour", "nominate", "login"];

function HuntAppContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<HuntTab>("near-me");

  useEffect(() => {
    const requested = searchParams.get("tab");
    if (requested && VALID_TABS.includes(requested as HuntTab)) {
      setTab(requested as HuntTab);
    }
  }, [searchParams]);

  useEffect(() => {
    const homeSlug = searchParams.get("home");
    if (!homeSlug) return;
    trackScanRequest({ slug: homeSlug, source: "qr" }).catch(() => { });
  }, [searchParams]);

  return (
    <main className="holiday-page min-h-screen">
      <HuntNav active={tab} onChange={setTab} />
      {tab === "near-me" && <NearMeView />}
      {tab === "my-tour" && <MyTourView />}
      {tab === "nominate" && <NominateView />}
      {tab === "login" && <LoginView />}
    </main>
  );
}

export default function HuntAppPage() {
  return (
    <Suspense fallback={<main className="holiday-page min-h-screen" />}>
      <HuntAppContent />
    </Suspense>
  );
}
