import QRCode from "qrcode";
import { getHomeBySlugRequest, type ApiHome } from "@/lib/api";
import { HouseIcon, StarIcon } from "@/lib/icons";

export default async function YardSignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let home: ApiHome | null = null;
  try {
    const res = await getHomeBySlugRequest(slug);
    home = res.home;
  } catch {
    // Backend not running, or this slug doesn't exist — render the fallback below.
    home = null;
  }
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const targetUrl = `${siteUrl}/h?home=${slug}`;
  const qrDataUrl = await QRCode.toDataURL(targetUrl, {
    margin: 1,
    color: { dark: "#0c1424", light: "#ffffff" },
    width: 320,
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-8 print:bg-white">
      <div className="w-full max-w-md rounded-2xl border-4 border-double border-gold bg-panel p-8 text-center print:border-black print:bg-white">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg holiday-gradient text-white">
          <HouseIcon width={22} height={22} />
        </div>
        <p className="mt-3 text-[13px] font-semibold tracking-[0.14em] text-gold print:text-black">
          HOME HOLIDAY HUNT
        </p>
        <h1 className="mt-2 text-[24px] font-bold text-ink print:text-black">
          {home?.title ?? "Featured Holiday Home"}
        </h1>
        <p className="mt-1 text-[14px] text-muted print:text-black">
          {home ? `${home.address}, ${home.city}` : "Address not found"}
        </p>

        <div className="mx-auto mt-6 w-fit rounded-xl bg-white p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="QR code to view this home" width={220} height={220} />
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-muted print:text-black">
          <StarIcon width={14} height={14} className="text-gold" />
          Scan to rate, leave a message, and add this stop to your tour
        </p>

        <p className="mt-6 text-[11px] uppercase tracking-wide text-muted-2 print:text-black">
          {siteUrl.replace(/^https?:\/\//, "")}
        </p>
      </div>
    </main>
  );
}