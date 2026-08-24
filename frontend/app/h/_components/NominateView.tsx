"use client";

import { useState } from "react";
import { PinIcon, WarningIcon, ArrowRightIcon, StarIcon } from "@/lib/icons";

export default function NominateView() {
  const [address, setAddress] = useState("");
  const [step] = useState(1);

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold text-ink">Nominate a Home</h1>
            <p className="mt-1 text-[14px] text-muted">
              Step {step} of 3 — Where is the home?
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-[12px] font-semibold text-gold">
            <StarIcon width={13} height={13} />
            +50 XP for valid nomination
          </span>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-panel-2">
          <div className="h-full w-1/3 holiday-gradient" />
        </div>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-green/30 bg-green/10 px-4 py-3 text-[13px] text-ink">
          <WarningIcon width={16} height={16} className="mt-0.5 shrink-0 text-green" />
          <span>
            Anyone can nominate any house — your own or someone else&apos;s. You don&apos;t
            need to know the owner!
          </span>
        </div>

        <p className="mt-6 text-[13px] font-medium text-muted">
          Drop a pin on the map or enter the address below
        </p>

        <div className="mt-2 flex h-56 items-center justify-center rounded-xl border border-border bg-[radial-gradient(circle_at_50%_40%,#16321f_0%,#0c1a12_60%,#081109_100%)]">
          <div className="flex flex-col items-center gap-1.5 text-muted">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red text-white shadow-lg">
              <PinIcon width={19} height={19} />
            </span>
            <span className="text-[13px]">Tap to drop a pin</span>
          </div>
        </div>

        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Or type the address..."
          className="mt-4 w-full rounded-lg border border-border bg-panel px-4 py-3 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />

        <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg holiday-gradient py-3 text-[14px] font-semibold text-white shadow-[0_0_18px_rgba(220,38,38,0.3)] transition hover:brightness-110">
          Next
          <ArrowRightIcon width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
