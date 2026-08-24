import Link from "next/link";
import { HouseIcon } from "@/lib/icons";

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 outline-none" aria-label="Home Holiday Hunt — go to homepage">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg holiday-gradient text-white shadow-[0_0_14px_rgba(220,38,38,0.35)]">
        <HouseIcon width={19} height={19} />
      </span>
      {!compact && (
        <span className="leading-[1.05]">
          <span className="block text-[13px] font-bold tracking-[0.14em] text-ink">
            HOME
          </span>
          <span className="block text-[11px] font-semibold tracking-[0.1em] text-gold">
            HOLIDAY HUNT
          </span>
        </span>
      )}
    </Link>
  );
}
