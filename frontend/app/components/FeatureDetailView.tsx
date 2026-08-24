import Link from "next/link";
import ContentPageShell, { BackToHomeLink } from "./ContentPageShell";
import type { FeaturePage } from "@/lib/siteContent";
import { ArrowRightIcon } from "@/lib/icons";

const TONE_CLASSES: Record<FeaturePage["tone"], string> = {
  purple: "border-purple/30 bg-purple/10 text-purple-300",
  red: "border-red/30 bg-red/10 text-red-300",
  green: "border-green/30 bg-green/10 text-green-300",
  gold: "border-gold/30 bg-gold/10 text-gold",
};

export default function FeatureDetailView({
  feature,
  children,
}: {
  feature: FeaturePage;
  children?: React.ReactNode;
}) {
  const Icon = feature.icon;

  return (
    <ContentPageShell eyebrow={feature.title}>
      <div className="pt-6">
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${TONE_CLASSES[feature.tone]}`}
        >
          <Icon width={26} height={26} />
        </span>

        <h1 className="mt-6 font-serif text-[32px] font-bold text-white sm:text-[40px]">
          {feature.title}
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/60">
          {feature.tagline}
        </p>

        <p className="mt-6 max-w-2xl text-[14.5px] leading-7 text-white/70">
          {feature.intro}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {feature.highlights.map((h) => {
            const HIcon = h.icon;
            return (
              <div key={h.title} className="card-glass rounded-xl p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <HIcon width={18} height={18} />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-white">{h.title}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/55">{h.desc}</p>
              </div>
            );
          })}
        </div>

        <Link
          href={feature.ctaHref}
          className="glow-purple mt-8 inline-flex items-center gap-2 rounded-lg bg-purple px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-purple-dark"
        >
          {feature.ctaLabel}
          <ArrowRightIcon width={15} height={15} />
        </Link>

        {children}

        <BackToHomeLink />
      </div>
    </ContentPageShell>
  );
}
