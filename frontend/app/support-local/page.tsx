import type { Metadata } from "next";
import FeatureDetailView from "@/app/components/FeatureDetailView";
import { FEATURES } from "@/lib/siteContent";
import { listSponsorsRequest } from "@/lib/api";
import { CrownIcon } from "@/lib/icons";

const feature = FEATURES.find((f) => f.slug === "support-local")!;

export const metadata: Metadata = {
  title: `${feature.title} — Home Holiday Hunt`,
  description: feature.tagline,
};

const TIER_LABEL: Record<string, string> = {
  platinum: "Platinum Sponsor",
  gold: "Gold Sponsor",
  local: "Local Business",
};

export default async function SupportLocalPage() {
  let sponsors: { id: string; name: string; tier: string }[] = [];
  try {
    const res = await listSponsorsRequest();
    sponsors = res.sponsors;
  } catch {
    // Backend not running/seeded yet — page still renders without the live list.
    sponsors = [];
  }

  return (
    <FeatureDetailView feature={feature}>
      <div className="mt-10">
        <h2 className="text-[18px] font-bold text-white">This Year&apos;s Sponsors</h2>
        {sponsors.length === 0 ? (
          <p className="mt-2 text-[13.5px] text-white/50">
            Sponsors will appear here once the backend is running and seeded — run{" "}
            <code className="rounded bg-panel-2 px-1.5 py-0.5 text-[12px]">npm run db:seed</code>{" "}
            in <code className="rounded bg-panel-2 px-1.5 py-0.5 text-[12px]">/backend</code>.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {sponsors.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-panel-2/60 p-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <CrownIcon width={16} height={16} />
                </span>
                <div>
                  <p className="text-[13.5px] font-semibold text-white">{s.name}</p>
                  <p className="text-[11.5px] text-white/50">
                    {TIER_LABEL[s.tier] ?? s.tier}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </FeatureDetailView>
  );
}