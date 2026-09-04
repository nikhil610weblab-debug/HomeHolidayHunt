"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiHome,
  ApiHomeStats,
  createHomeRequest,
  getHomeStatsRequest,
  listHomesRequest,
  listMyHomesRequest,
  requestHomeClaimRequest,
  requestYardSignReplacementRequest,
  updateHomeRequest,
  verifyHomeClaimRequest,
} from "@/lib/api";
import {
  ClockIcon,
  EyeIcon,
  HeartIcon,
  HouseIcon,
  KeyIcon,
  LinkIcon,
  PrintIcon,
  SearchIcon,
  WarningIcon,
} from "@/lib/icons";

const STATS_POLL_MS = 15000;

export default function HomesPanel({ token }: { token: string }) {
  const [homes, setHomes] = useState<ApiHome[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listMyHomesRequest(token);
      setHomes(res.homes);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load your listings.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  if (isLoading) {
    return <p className="text-[13.5px] text-muted">Loading your listings…</p>;
  }

  if (error) {
    return (
      <p className="flex items-center gap-1.5 text-[13px] text-red-300">
        <WarningIcon width={14} height={14} /> {error}
      </p>
    );
  }

  if (isAdding) {
    return (
      <AddHomeForm
        token={token}
        onCancel={() => setIsAdding(false)}
        onDone={() => {
          setIsAdding(false);
          refresh();
        }}
      />
    );
  }
    if (isClaiming) {
    return (
      <ClaimHomeFlow
        token={token}
        onCancel={() => setIsClaiming(false)}
        onDone={() => {
          setIsClaiming(false);
          refresh();
        }}
      />
    );
  }

  if (homes.length === 0) {
    return (
      <div className="card-glass rounded-xl p-6 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
          <HouseIcon width={20} height={20} />
        </span>
        <p className="mt-3 text-[14px] font-semibold text-ink">No listings yet</p>
        <p className="mt-1 text-[13px] text-muted">
          If a nomination for your home was approved, it's live on the map but unclaimed until
          you verify you're the resident — search for it below. Otherwise, add your home directly.
        </p>
        <div className="mt-4 flex justify-center gap-2.5">
          <button
            onClick={() => setIsClaiming(true)}
            className="rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
          >
            Claim Your Home
          </button>
          <button
            onClick={() => setIsAdding(true)}
            className="rounded-lg holiday-gradient px-4 py-2 text-[13px] font-semibold text-white"
          >
            + Add Your Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setIsClaiming(true)}
          className="rounded-lg border border-border px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-panel"
        >
          Claim a Home
        </button>
        <button
          onClick={() => setIsAdding(true)}
          className="rounded-lg border border-border px-3 py-1.5 text-[12.5px] font-medium text-ink hover:bg-panel"
        >
          + Add Another Home
        </button>
      </div>

      {homes.map((home) =>
        editingId === home.id ? (
          <HomeForm
            key={home.id}
            token={token}
            home={home}
            onCancel={() => setEditingId(null)}
            onDone={() => {
              setEditingId(null);
              refresh();
            }}
          />
        ) : (
          <div key={home.id} className="card-glass rounded-xl p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <HouseIcon width={16} height={16} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">
                    {home.title || home.address}
                  </p>
                  <p className="mt-0.5 text-[12px] text-muted-2">
                    {home.address}, {home.city}, {home.state}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingId(home.id)}
                className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
              >
                Edit
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-border pt-3 text-[12.5px] text-muted">
              <span className="flex items-center gap-1.5">
                <ClockIcon width={13} height={13} />
                {home.listingHours || "Hours not set"}
              </span>
              <span className="flex items-center gap-1.5">
                <HeartIcon width={13} height={13} />
                {home.thankYouNote ? "Thank-you note set" : "No thank-you note yet"}
              </span>
              <span className="flex items-center gap-1.5">
                <LinkIcon width={13} height={13} />
                {home.charityLink ? (home.charityName || "Charity link set") : "No charity link yet"}
              </span>
            </div>

            <HomeStatsBar token={token} homeId={home.id} />
            <SignPanel token={token} homeId={home.id} slug={home.slug} />
          </div>
        )
      )}
    </div>
  );
}

function HomeStatsBar({ token, homeId }: { token: string; homeId: string }) {
  const [stats, setStats] = useState<ApiHomeStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await getHomeStatsRequest(token, homeId);
        if (!cancelled) setStats(res.stats);
      } catch {
        // Stats are supplementary — fail silently rather than blocking the card.
      }
    }

    load();
    const interval = setInterval(load, STATS_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token, homeId]);

  if (!stats) return null;

  return (
    <div className="mt-3 grid grid-cols-4 gap-2 border-t border-border pt-3">
      <div className="text-center">
        <p className="text-[15px] font-bold text-ink">{stats.totalScans}</p>
        <p className="text-[10.5px] text-muted-2">QR Scans</p>
      </div>
      <div className="text-center">
        <p className="text-[15px] font-bold text-ink">{stats.scansToday}</p>
        <p className="text-[10.5px] text-muted-2">Scans Today</p>
      </div>
      <div className="text-center">
        <p className="text-[15px] font-bold text-ink">{stats.totalMessages}</p>
        <p className="text-[10.5px] text-muted-2">Messages</p>
      </div>
      <div className="text-center">
        <p className="text-[15px] font-bold text-ink">
          {stats.ratingCount ? stats.ratingAvg.toFixed(1) : "—"}
        </p>
        <p className="text-[10.5px] text-muted-2">
          Rating {stats.ratingCount ? `(${stats.ratingCount})` : ""}
        </p>
      </div>
    </div>
  );
}

function SignPanel({ token, homeId, slug }: { token: string; homeId: string; slug: string }) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [reason, setReason] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitRequest() {
    setError(null);
    setIsSending(true);
    try {
      await requestYardSignReplacementRequest(token, homeId, reason.trim() || undefined);
      setSent(true);
      setIsRequesting(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send that request.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="mt-3 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`/yard-sign/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
        >
          <PrintIcon width={13} height={13} />
          View / Print QR Sign
        </a>
        {!sent ? (
          <button
            onClick={() => setIsRequesting((v) => !v)}
            className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
          >
            Request a Replacement Sign
          </button>
        ) : (
          <span className="text-[12px] text-muted">
            Replacement requested — an admin will follow up.
          </span>
        )}
      </div>

      {
        isRequesting && !sent && (
          <div className="mt-2.5 flex flex-col gap-2">
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional: let us know what happened (lost, damaged, faded, etc.)"
              rows={2}
              className="resize-none rounded-lg border border-border bg-panel px-3 py-2 text-[12.5px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />
            {error && (
              <p className="flex items-center gap-1.5 text-[12px] text-red-300">
                <WarningIcon width={12} height={12} /> {error}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={submitRequest}
                disabled={isSending}
                className="rounded-lg holiday-gradient px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-60"
              >
                {isSending ? "Sending…" : "Send Request"}
              </button>
              <button
                onClick={() => setIsRequesting(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-muted hover:bg-panel"
              >
                Cancel
              </button>
            </div>
          </div>
        )
      }
    </div >
  );
}

function AddHomeForm({
  token,
  onCancel,
  onDone,
}: {
  token: string;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!address.trim() || !city.trim() || !state.trim()) {
      setError("Address, city, and state are required.");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      // Reuse the same offline geocoder the nomination flow uses to turn
      // the address into map coordinates.
      const geo = await fetch(`/api/geocode?address=${encodeURIComponent(address.trim())}`).then((r) =>
        r.json()
      );
      const lat = typeof geo.lat === "number" ? geo.lat : 33.749;
      const lng = typeof geo.lng === "number" ? geo.lng : -84.388;

      await createHomeRequest(token, {
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        lat,
        lng,
        title: title.trim() || undefined,
      });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add your home.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-panel-2/60 p-4">
      <p className="text-[14px] font-semibold text-ink">Add Your Home</p>
      <p className="mt-0.5 text-[12px] text-muted-2">
        This lists it live on the map and lets you track scans, messages, and ratings.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          Street address
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="123 Maple Street"
            className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
          />
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
            City
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Sandy Springs"
              className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
            State
            <input
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="GA"
              className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          Display title (optional)
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Griswold House"
            className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
          />
        </label>
      </div>

      {error && <p className="mt-2 text-[12px] text-red-300">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          onClick={submit}
          disabled={isSaving}
          className="flex-1 rounded-lg holiday-gradient py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Adding…" : "Add Home"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-border py-2 text-[12.5px] font-medium text-muted hover:bg-panel"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function HomeForm({
  token,
  home,
  onCancel,
  onDone,
}: {
  token: string;
  home: ApiHome;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [listingHours, setListingHours] = useState(home.listingHours ?? "");
  const [thankYouNote, setThankYouNote] = useState(home.thankYouNote ?? "");
  const [charityName, setCharityName] = useState(home.charityName ?? "");
  const [charityLink, setCharityLink] = useState(home.charityLink ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (charityLink.trim()) {
      try {
        new URL(charityLink.trim());
      } catch {
        setError("Charity link must be a full URL, e.g. https://example.org/donate");
        return;
      }
    }

    setError(null);
    setIsSaving(true);
    try {
      await updateHomeRequest(token, home.id, {
        listingHours: listingHours.trim(),
        thankYouNote: thankYouNote.trim(),
        charityName: charityName.trim(),
        charityLink: charityLink.trim(),
      });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your listing.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-panel-2/60 p-4">
      <p className="text-[14px] font-semibold text-ink">{home.title || home.address}</p>
      <p className="mt-0.5 text-[12px] text-muted-2">
        {home.address}, {home.city}, {home.state}
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          Listing hours
          <input
            value={listingHours}
            onChange={(e) => setListingHours(e.target.value)}
            placeholder="e.g. Nightly 6–9pm, closed Christmas Day"
            className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
          />
        </label>

        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          Thank-you note for visitors
          <textarea
            value={thankYouNote}
            onChange={(e) => setThankYouNote(e.target.value)}
            placeholder="Thanks so much for stopping by and supporting our display!"
            rows={3}
            className="resize-none rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
            Charity name (optional)
            <input
              value={charityName}
              onChange={(e) => setCharityName(e.target.value)}
              placeholder="e.g. Local Toy Drive"
              className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
            Charity link
            <input
              value={charityLink}
              onChange={(e) => setCharityLink(e.target.value)}
              placeholder="https://example.org/donate"
              className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />
          </label>
        </div>
      </div>

      {error && <p className="mt-2 text-[12px] text-red-300">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          onClick={submit}
          disabled={isSaving}
          className="flex-1 rounded-lg holiday-gradient py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving…" : "Save Changes"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-border py-2 text-[12.5px] font-medium text-muted hover:bg-panel"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
// Two-step "claim your home" flow: search for the unclaimed listing by
// address, request a verification code, then enter it to take ownership.
function ClaimHomeFlow({
  token,
  onCancel,
  onDone,
}: {
  token: string;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState<"search" | "verify">("search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ApiHome[]>([]);
  const [selected, setSelected] = useState<ApiHome | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!query.trim()) return;

    setIsSearching(true);
    try {
      const res = await listHomesRequest(undefined, undefined, { address: query.trim(), unclaimed: true });
      setResults(res.homes);
      if (res.homes.length === 0) {
        setError("No unclaimed homes found matching that address.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Search failed. Please try again.");
    } finally {
      setIsSearching(false);
    }
  }

  async function handleRequestCode(home: ApiHome) {
    setError(null);
    setInfo(null);
    setSelected(home);
    setIsSubmitting(true);
    try {
      const res = await requestHomeClaimRequest(token, home.id);
      setInfo(res.message);
      setStep("verify");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send a verification code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError(null);

    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit code exactly as sent.");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyHomeClaimRequest(token, selected.id, code.trim());
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="card-glass rounded-xl p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
          <KeyIcon width={16} height={16} />
        </span>
        <div>
          <p className="text-[14px] font-semibold text-ink">Claim your home</p>
          <p className="text-[12px] text-muted-2">
            {step === "search"
              ? "Find your address, then verify you're the resident with a one-time code."
              : `Enter the code we sent for ${selected?.address}.`}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[12.5px] text-red-300">
          <WarningIcon width={15} height={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {info && step === "verify" && (
        <div className="mt-4 rounded-lg border border-green/30 bg-green/10 px-3 py-2.5 text-[12.5px] text-green">
          {info}
        </div>
      )}

      {step === "search" ? (
        <>
          <form onSubmit={handleSearch} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <SearchIcon
                width={14}
                height={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-2"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by street address"
                className="w-full rounded-lg border border-border bg-panel-2 py-2 pl-9 pr-3 text-[13.5px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="shrink-0 rounded-lg holiday-gradient px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              {isSearching ? "Searching…" : "Search"}
            </button>
          </form>

          {results.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {results.map((home) => (
                <div
                  key={home.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-ink">{home.address}</p>
                    <p className="truncate text-[11.5px] text-muted-2">
                      {home.city}, {home.state}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRequestCode(home)}
                    disabled={isSubmitting}
                    className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel disabled:opacity-60"
                  >
                    This is mine
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={onCancel}
            className="mt-4 text-[12.5px] font-medium text-muted hover:text-ink"
          >
            Cancel
          </button>
        </>
      ) : (
        <form onSubmit={handleVerify} className="mt-4">
          <label className="block text-[12.5px] font-medium text-muted">6-digit code</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            placeholder="000000"
            className="mt-1.5 w-full rounded-lg border border-border bg-panel-2 px-3.5 py-2.5 text-center text-[20px] tracking-[0.3em] text-ink placeholder:text-muted-2 outline-none focus:border-green"
          />
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep("search")}
              className="rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg holiday-gradient px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              {isSubmitting ? "Verifying…" : "Verify & Claim"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}