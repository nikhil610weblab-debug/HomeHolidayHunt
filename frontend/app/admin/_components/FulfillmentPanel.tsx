"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiFulfillment,
  createFulfillmentRequest,
  deleteFulfillmentRequest,
  listFulfillmentsRequest,
  updateFulfillmentRequest,
} from "@/lib/api";
import { PlusIcon, RouteIcon, TrashIcon, WarningIcon } from "@/lib/icons";

const STATUSES: ApiFulfillment["status"][] = ["pending", "shipped", "delivered"];

export default function FulfillmentPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<ApiFulfillment["status"] | "">("");
  const [items, setItems] = useState<ApiFulfillment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listFulfillmentsRequest(token, status || undefined);
      setItems(res.fulfillments);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load fulfillments.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleStatusChange(id: string, next: ApiFulfillment["status"]) {
    setBusyId(id);
    try {
      await updateFulfillmentRequest(token, id, { status: next });
      await refresh();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't update status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this fulfillment record?")) return;
    try {
      await deleteFulfillmentRequest(token, id);
      setItems((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't delete this record.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setStatus("")}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
              status === "" ? "bg-panel-2 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            All
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition ${
                status === s ? "bg-panel-2 text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <button
          onClick={() => setIsCreating((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-[12.5px] font-medium text-ink hover:bg-panel"
        >
          <PlusIcon width={13} height={13} />
          New Record
        </button>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-red-300">
          <WarningIcon width={14} height={14} /> {error}
        </p>
      )}

      {isCreating && (
        <FulfillmentForm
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
      ) : items.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No fulfillment records match this filter.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {items.map((f) => (
            <div key={f.id} className="card-glass flex items-center justify-between gap-4 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <RouteIcon width={16} height={16} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{f.item}</p>
                  <p className="text-[12px] text-muted-2">
                    For {f.recipientName}
                    {f.home ? ` · ${f.home.address}` : ""}
                  </p>
                  {f.notes && <p className="mt-1 text-[12.5px] text-muted">{f.notes}</p>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <select
                  value={f.status}
                  disabled={busyId === f.id}
                  onChange={(e) => handleStatusChange(f.id, e.target.value as ApiFulfillment["status"])}
                  className="rounded-lg border border-border bg-panel px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-green disabled:opacity-60"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleDelete(f.id)}
                  className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-red-300 hover:bg-panel"
                >
                  <TrashIcon width={13} height={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FulfillmentForm({
  token,
  onCancel,
  onDone,
}: {
  token: string;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [item, setItem] = useState("");
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!recipientName.trim() || !item.trim()) {
      setError("Recipient name and item are required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await createFulfillmentRequest(token, {
        recipientName: recipientName.trim(),
        recipientEmail: recipientEmail.trim() || undefined,
        item: item.trim(),
        notes: notes.trim() || undefined,
      });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save this record.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-border bg-panel-2/60 p-4">
      <div className="grid grid-cols-2 gap-2.5">
        <input
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="Recipient name"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <input
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
          placeholder="Recipient email (optional)"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <input
          value={item}
          onChange={(e) => setItem(e.target.value)}
          placeholder="Item (e.g. Winner prize basket)"
          className="col-span-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
          rows={2}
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
          {isSaving ? "Saving…" : "Add Record"}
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