"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiSponsor,
  createSponsorRequest,
  deleteSponsorRequest,
  listSponsorsRequest,
  updateSponsorRequest,
} from "@/lib/api";
import { CrownIcon, PlusIcon, TrashIcon, WarningIcon } from "@/lib/icons";

const TIERS: ApiSponsor["tier"][] = ["local", "gold", "platinum"];

export default function SponsorsPanel({ token }: { token: string }) {
  const [sponsors, setSponsors] = useState<ApiSponsor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listSponsorsRequest();
      setSponsors(res.sponsors);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load sponsors.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Remove this sponsor?")) return;
    try {
      await deleteSponsorRequest(token, id);
      setSponsors((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't remove this sponsor.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-muted">Sponsors shown publicly on the site, grouped by tier.</p>
        <button
          onClick={() => setIsCreating((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-[12.5px] font-medium text-ink hover:bg-panel"
        >
          <PlusIcon width={13} height={13} />
          New Sponsor
        </button>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-red-300">
          <WarningIcon width={14} height={14} /> {error}
        </p>
      )}

      {isCreating && (
        <SponsorForm
          token={token}
          onCancel={() => setIsCreating(false)}
          onDone={() => {
            setIsCreating(false);
            refresh();
          }}
        />
      )}

      {isLoading ? (
        <p className="mt-6 text-[13.5px] text-muted">Loading…</p>
      ) : sponsors.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No sponsors yet — add the first one above.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {sponsors.map((s) =>
            editingId === s.id ? (
              <SponsorForm
                key={s.id}
                token={token}
                existing={s}
                onCancel={() => setEditingId(null)}
                onDone={() => {
                  setEditingId(null);
                  refresh();
                }}
              />
            ) : (
              <div key={s.id} className="card-glass flex items-center justify-between gap-4 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                    <CrownIcon width={16} height={16} />
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                      {s.name}
                      <span className="rounded-full bg-panel-2 px-2 py-0.5 text-[10.5px] font-medium capitalize text-muted">
                        {s.tier}
                      </span>
                      {s.city && (
                        <span className="rounded-full bg-panel-2 px-2 py-0.5 text-[10.5px] font-medium text-muted">
                          {s.city}
                        </span>
                      )}                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
                    </p>
                    {s.url && <p className="mt-0.5 text-[12px] text-muted-2">{s.url}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => setEditingId(s.id)}
                    className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-red-300 hover:bg-panel"
                  >
                    <TrashIcon width={13} height={13} />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

function SponsorForm({
  token,
  existing,
  onCancel,
  onDone,
}: {
  token: string;
  existing?: ApiSponsor;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [logoUrl, setLogoUrl] = useState(existing?.logoUrl ?? "");
  const [url, setUrl] = useState(existing?.url ?? "");
  const [tier, setTier] = useState<ApiSponsor["tier"]>(existing?.tier ?? "local");
  const [city, setCity] = useState(existing?.city ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!name.trim()) {
      setError("Sponsor name is required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        logoUrl: logoUrl.trim() || undefined,
        url: url.trim() || undefined,
        tier,
        city: city.trim() || undefined,
      };
      if (existing) {
        await updateSponsorRequest(token, existing.id, payload);
      } else {
        await createSponsorRequest(token, payload);
      }
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save this sponsor.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-border bg-panel-2/60 p-4">
      <div className="grid grid-cols-2 gap-2.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Sponsor name"
          className="col-span-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <select
          value={tier}
          onChange={(e) => setTier(e.target.value as ApiSponsor["tier"])}
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
        >
          {TIERS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (blank = shown everywhere)"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Website URL (optional)"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <input
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
          placeholder="Logo URL (optional)"
          className="col-span-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
      </div>

      {error && <p className="mt-2 text-[12px] text-red-300">{error}</p>}

      <div className="mt-3 flex gap-2">
        <button
          onClick={submit}
          disabled={isSaving}
          className="flex-1 rounded-lg holiday-gradient py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving…" : existing ? "Save Changes" : "Add Sponsor"}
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