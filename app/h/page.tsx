"use client";

import { useState } from "react";
import HuntNav from "./_components/HuntNav";
import NearMeView from "./_components/NearMeView";
import MyTourView from "./_components/MyTourView";
import NominateView from "./_components/NominateView";
import LoginView from "./_components/LoginView";

export type HuntTab = "near-me" | "my-tour" | "nominate" | "login";

export default function HuntAppPage() {
  const [tab, setTab] = useState<HuntTab>("near-me");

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
