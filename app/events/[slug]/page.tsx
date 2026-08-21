import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ContentPageShell, { BackToHomeLink } from "@/app/components/ContentPageShell";
import { EVENTS } from "@/lib/siteContent";
import { ArrowRightIcon, PinIcon } from "@/lib/icons";

const ART_BG: Record<(typeof EVENTS)[number]["art"], string> = {
  halloween: "bg-[radial-gradient(circle_at_50%_20%,#f97316,transparent_30%),linear-gradient(135deg,#160a09,#080c18)]",
  christmas: "bg-[radial-gradient(circle_at_50%_20%,#eab308,transparent_22%),linear-gradient(135deg,#062d1d,#081326)]",
  patrick: "bg-[radial-gradient(circle_at_50%_20%,#22c55e,transparent_30%),linear-gradient(135deg,#031b13,#081326)]",
  easter: "bg-[radial-gradient(circle_at_50%_20%,#e879f9,transparent_30%),linear-gradient(135deg,#211128,#081326)]",
};

export function generateStaticParams() {
  return EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = EVENTS.find((e) => e.slug === slug);
  if (!event) return { title: "Event — Home Holiday Hunt" };
  return {
    title: `${event.name} — Home Holiday Hunt`,
    description: event.description,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = EVENTS.find((e) => e.slug === slug);
  if (!event) notFound();

  return (
    <ContentPageShell eyebrow={event.name}>
      <div className="pt-6">
        <div
          className={`relative flex h-48 items-end overflow-hidden rounded-2xl border border-white/10 p-6 ${ART_BG[event.art]}`}
        >
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]" />
          <span className="relative text-[64px] drop-shadow-[0_0_18px_rgba(255,255,255,.25)]">
            {event.icon}
          </span>
          <span className="absolute right-5 top-5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
            {event.status}
          </span>
        </div>

        <h1 className="mt-6 font-serif text-[32px] font-bold text-white sm:text-[40px]">
          {event.name}
        </h1>
        <p className="mt-1.5 text-[14px] font-medium text-gold">{event.range}</p>
        <p className="mt-4 max-w-2xl text-[14.5px] leading-7 text-white/70">
          {event.description}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {event.details.map((d) => (
            <div key={d.label} className="card-glass rounded-xl p-5">
              <p className="text-[11px] uppercase tracking-wide text-white/45">{d.label}</p>
              <p className="mt-1.5 text-[16px] font-bold text-white">{d.value}</p>
            </div>
          ))}
        </div>

        <Link
          href="/h"
          className="glow-purple mt-8 inline-flex items-center gap-2 rounded-lg bg-purple px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-purple-dark"
        >
          <PinIcon width={16} height={16} />
          Explore homes for this event
          <ArrowRightIcon width={15} height={15} />
        </Link>

        <div className="mt-10">
          <h2 className="text-[18px] font-bold text-white">More Events</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {EVENTS.filter((e) => e.slug !== event.slug).map((e) => (
              <Link
                key={e.slug}
                href={`/events/${e.slug}`}
                className="rounded-lg border border-border bg-panel-2/60 p-3.5 transition hover:border-white/20"
              >
                <span className="text-[22px]">{e.icon}</span>
                <p className="mt-1.5 text-[13px] font-semibold text-white">{e.name}</p>
                <p className="text-[11.5px] text-white/50">{e.range}</p>
              </Link>
            ))}
          </div>
        </div>

        <BackToHomeLink />
      </div>
    </ContentPageShell>
  );
}
