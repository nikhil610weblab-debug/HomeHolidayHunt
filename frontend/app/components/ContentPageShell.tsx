import Link from "next/link";
import SiteHeader from "./SiteHeader";
import { ArrowRightIcon, HeartIcon } from "@/lib/icons";

export default function ContentPageShell({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <main className="holiday-page min-h-screen">
      <div className="string-lights" aria-hidden="true" />
      <SiteHeader />

      <div className="relative z-10 mx-auto max-w-[1000px] px-5 pb-4 pt-6 sm:px-8">
        <nav className="flex items-center gap-1.5 text-[12.5px] text-white/50">
          <Link href="/" className="hover:text-white/80">
            Home
          </Link>
          <span>/</span>
          <span className="text-white/75">{eyebrow}</span>
        </nav>
      </div>

      <div className="relative z-10 mx-auto max-w-[1000px] px-5 pb-20 sm:px-8">{children}</div>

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

export function BackToHomeLink() {
  return (
    <Link
      href="/"
      className="mt-10 inline-flex items-center gap-1.5 text-[13px] font-semibold text-purple-300 hover:text-purple-200"
    >
      <span className="rotate-180">
        <ArrowRightIcon width={14} height={14} />
      </span>
      Back to homepage
    </Link>
  );
}
