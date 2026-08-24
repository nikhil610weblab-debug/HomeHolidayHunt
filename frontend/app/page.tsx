import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import SignUpButton from "./components/SignUpButton";
import { FEATURES, EVENTS } from "@/lib/siteContent";
import {
  HeartIcon,
  PinIcon,
  ArrowRightIcon,
  MapIcon,
  UsersIcon,
  StarIcon,
  CheckIcon,
  HouseIcon,
} from "@/lib/icons";

const STATS = [
  { value: "942+", label: "Decorated Homes", icon: HouseIcon },
  { value: "18,492+", label: "Happy Visitors", icon: UsersIcon },
  { value: "6,732+", label: "Guest Book Messages", icon: HeartIcon },
  { value: "4.8", label: "Average Rating", icon: StarIcon },
];

const TONE_CLASSES: Record<string, string> = {
  purple: "border-purple/30 bg-purple/10 text-purple-300",
  red: "border-red/30 bg-red/10 text-red-300",
  green: "border-green/30 bg-green/10 text-green-300",
  gold: "border-gold/30 bg-gold/10 text-gold",
};

const ART_BG: Record<string, string> = {
  halloween: "bg-[radial-gradient(circle_at_50%_20%,#f97316,transparent_30%),linear-gradient(135deg,#160a09,#080c18)]",
  christmas: "bg-[radial-gradient(circle_at_50%_20%,#eab308,transparent_22%),linear-gradient(135deg,#062d1d,#081326)]",
  patrick: "bg-[radial-gradient(circle_at_50%_20%,#22c55e,transparent_30%),linear-gradient(135deg,#031b13,#081326)]",
  easter: "bg-[radial-gradient(circle_at_50%_20%,#e879f9,transparent_30%),linear-gradient(135deg,#211128,#081326)]",
};

export default function Home() {
  return (
    <main className="holiday-page">
      <div className="string-lights" aria-hidden="true" />
      <SiteHeader />

      <section className="relative z-10 mx-auto max-w-[1440px] px-5 pb-8 pt-8 sm:px-8 lg:pt-10">
        <div className="grid min-h-[560px] items-center gap-7 lg:grid-cols-[.9fr_1.1fr]">
          <div className="relative z-10 max-w-[610px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.035] px-4 py-2 text-[12px] font-medium text-white/85 shadow-lg backdrop-blur">
              <HeartIcon width={14} height={14} className="text-gold" />
              Bringing Communities Together
            </span>

            <h1 className="mt-6 text-[46px] font-bold leading-[.98] tracking-[-1.5px] text-white sm:text-[60px] lg:text-[67px]">
              Lights Bring Joy.
              <br />
              <span className="font-script text-[52px] font-normal tracking-normal text-gold sm:text-[68px] lg:text-[76px]">
                We Bring You There.
              </span>
            </h1>

            <p className="mt-6 max-w-[540px] text-[15px] leading-7 text-white/72 sm:text-[16px]">
              Discover beautifully decorated homes, plan your holiday tour, share the magic,
              and make memories that last a lifetime.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/h" className="glow-purple flex items-center gap-2 rounded-lg bg-purple px-5 py-3.5 text-[14px] font-semibold text-white transition hover:bg-purple-dark">
                <PinIcon width={17} height={17} />
                Explore Homes Near You
              </Link>
              <a href="#how-it-works" className="flex items-center gap-2 rounded-lg border border-white/20 bg-black/10 px-5 py-3.5 text-[14px] font-semibold text-white transition hover:bg-white/[.06]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/50 text-[9px]">▶</span>
                See How It Works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-[12.5px] text-white/65">
              <span className="flex items-center gap-2"><MapIcon width={16} height={16} /> Interactive Map</span>
              <span className="flex items-center gap-2"><UsersIcon width={16} height={16} /> Plan Your Tour</span>
              <span className="flex items-center gap-2"><HeartIcon width={16} height={16} /> Share &amp; Connect</span>
            </div>
          </div>

          <div className="relative min-h-[470px] overflow-hidden rounded-[28px] border border-white/10 bg-[#081126] shadow-[0_30px_100px_rgba(0,0,0,.45)]">
            <div className="hero-house absolute inset-0" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgba(255,178,49,.2),transparent_35%)]" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#030816] via-[#030816]/55 to-transparent" />

            <div className="absolute bottom-5 right-5 w-[260px] rounded-2xl border border-white/15 bg-black/60 p-4 shadow-2xl backdrop-blur-xl sm:w-[285px]">
              <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[.12em] text-green-300">
                <span className="h-2 w-2 rounded-full bg-green shadow-[0_0_10px_#22c55e]" />
                CURRENTLY ACTIVE EVENT
              </p>
              <p className="mt-2 text-[18px] font-bold text-white">🎄 Christmas 2026</p>
              <p className="mt-0.5 text-[12px] text-white/60">Nov 15 – Dec 31, 2026</p>
              <Link href="/events/christmas-2026" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-purple px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-purple-dark">
                View Event Details <ArrowRightIcon width={13} height={13} />
              </Link>
            </div>
          </div>
        </div>

        <div className="relative z-10 -mt-1 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/25 bg-white/[.93] shadow-[0_12px_45px_rgba(255,255,255,.12)] backdrop-blur-xl lg:grid-cols-4">
          {STATS.map((s, index) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className={`flex items-center gap-3 px-5 py-5 sm:px-7 ${index < 3 ? "lg:border-r lg:border-black/10" : ""} ${index < 2 ? "border-b border-black/10 lg:border-b-0" : ""}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple/10 text-purple"><Icon width={21} height={21} /></span>
                <div><p className="font-serif text-[23px] font-bold leading-none text-slate-900">{s.value}</p><p className="mt-1 text-[11.5px] text-slate-600">{s.label}</p></div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[.25em] text-gold/80">Make the season memorable</p>
          <h2 className="mt-2 font-serif text-[30px] font-bold text-white sm:text-[36px]">
            Everything You Need for a <span className="font-script text-[38px] font-normal text-gold">Magical Experience</span>
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.title}
                href={`/${f.slug}`}
                className="card-glass group rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl border ${TONE_CLASSES[f.tone]}`}><Icon width={22} height={22} /></span>
                <p className="mt-5 font-serif text-[17px] font-bold text-white">{f.title}</p>
                <p className="mt-2 text-[13px] leading-6 text-white/55">{f.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-purple-300 group-hover:text-purple-200">
                  Learn more <ArrowRightIcon width={13} height={13} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="events" className="relative z-10 mx-auto max-w-[1440px] px-5 pb-16 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-[11px] uppercase tracking-[.22em] text-gold/70">Celebrate every season</p><h2 className="mt-1 font-serif text-[25px] font-bold text-white">Upcoming Events</h2></div>
          <Link href="#events" className="flex items-center gap-1 text-[13px] font-semibold text-purple-300 hover:text-purple-200">View All Events <ArrowRightIcon width={14} height={14} /></Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EVENTS.map((e) => (
            <Link
              key={e.slug}
              href={`/events/${e.slug}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#091326] shadow-xl transition hover:-translate-y-1 hover:border-white/20"
            >
              <div className={`relative flex h-36 items-end overflow-hidden p-4 ${ART_BG[e.art]}`}>
                <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]" />
                <span className="relative text-[44px] drop-shadow-[0_0_18px_rgba(255,255,255,.25)]">{e.icon}</span>
                <span className="absolute right-4 top-4 rounded-full bg-black/35 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">{e.status}</span>
              </div>
              <div className="p-4">
                <h3 className="text-[14px] font-semibold text-white">{e.name}</h3>
                <p className="mt-2 text-[11.5px] text-white/50">{e.range}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-purple-300 group-hover:text-purple-200">
                  View details <ArrowRightIcon width={12} height={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="about" className="relative z-10 mx-auto max-w-[1440px] px-5 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#0b172c] via-[#10152c] to-[#0a1428] p-7 sm:p-10">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-purple/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[.9fr_1.1fr_1fr] lg:items-center">
            <div className="hidden h-40 rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_35%,rgba(124,58,237,.25),transparent_50%),linear-gradient(135deg,#0d1a30,#040914)] lg:block">
              <div className="flex h-full items-center justify-center gap-3 text-gold"><HeartIcon width={34} height={34} /><HouseIcon width={34} height={34} /><StarIcon width={34} height={34} /></div>
            </div>
            <div>
              <h2 className="font-serif text-[25px] font-bold text-white">A Community That Celebrates <span className="font-script text-[34px] font-normal text-gold">Together</span> ♡</h2>
              <blockquote className="mt-4 max-w-md text-[14px] italic leading-7 text-white/65">“This has become our favorite family tradition! We look forward to it every year.”</blockquote>
              <p className="mt-2 text-[12px] font-semibold text-white/40">— The Johnson Family</p>
            </div>
            <div className="space-y-3 text-[13px] text-white/70">
              <p>Join thousands of families creating memories and supporting our community.</p>
              {["Family Friendly", "Free to Participate", "Open to Everyone"].map((c) => <span key={c} className="flex items-center gap-2"><CheckIcon width={15} height={15} className="text-green-400" />{c}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="relative z-10 mx-auto max-w-[1440px] px-5 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-purple/30 bg-gradient-to-r from-[#25145c] via-[#26165b] to-[#102d42] px-7 py-10 text-center shadow-[0_18px_60px_rgba(63,33,125,.2)] sm:px-12">
          <div className="absolute inset-x-0 top-0 h-14 opacity-70 string-lights" />
          <h2 className="relative font-serif text-[28px] font-bold text-white sm:text-[34px]">Ready to Start Your Holiday Adventure?</h2>
          <p className="relative mt-2 text-[14px] text-white/70">Sign up for free to unlock addresses, plan tours, and join the fun!</p>
          <SignUpButton className="relative mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-[14px] font-semibold text-purple-dark shadow-xl hover:bg-white/90">Sign Up Free <ArrowRightIcon width={15} height={15} /></SignUpButton>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-6 py-10 text-center">
        <nav className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[13px] font-medium text-white/60">
          <Link href="/support-local" className="transition hover:text-white">Sponsors</Link>
          <Link href="/#about" className="transition hover:text-white">About Us</Link>
          <Link href="/#contact" className="transition hover:text-white">Contact</Link>
        </nav>
        <p className="mt-5 text-[12px] text-white/35">
          © {new Date().getFullYear()} Home Holiday Hunt. Made with{" "}
          <HeartIcon width={11} height={11} className="inline text-red" /> for the community.
        </p>
      </footer>
    </main>
  );
}
