"use client";

import { useState } from "react";
import { PinIcon, WarningIcon, ArrowRightIcon, StarIcon, CheckIcon } from "@/lib/icons";
import HuntMap from "./HuntMap";
import { useAuth, ApiError } from "@/lib/AuthContext";
import { useAuthModal } from "@/lib/AuthModalContext";
import { createNominationRequest } from "@/lib/api";

type Pin = { lat: number; lng: number };

const DEFAULT_CENTER: [number, number] = [33.88, -84.34];

export default function NominateView() {
  const { token, user } = useAuth();
  const { openLogin } = useAuthModal();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [address, setAddress] = useState("");
  const [pin, setPin] = useState<Pin | null>(null);
  const [notes, setNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const [stepError, setStepError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);

  function handleMapClick(lat: number, lng: number) {
    setPin({ lat, lng });
    setStepError(null);
  }

  async function goNextFromStep1() {
    setStepError(null);
    const trimmed = address.trim();

    if (!trimmed && !pin) {
      setStepError("Drop a pin on the map or type an address to continue.");
      return;
    }
    if (!trimmed) {
      setStepError("Please also enter an address for this home.");
      return;
    }

    if (!pin) {
      setIsWorking(true);
      try {
        const res = await fetch(`/api/geocode?address=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        if (res.ok && typeof data.lat === "number" && typeof data.lng === "number") {
          setPin({ lat: data.lat, lng: data.lng });
        }
      } catch {
        // Non-fatal — nomination can still be submitted with just an address.
      } finally {
        setIsWorking(false);
      }
    }

    setStep(2);
  }

  async function handleSubmit() {
    setStepError(null);

    if (!token) {
      openLogin();
      setStepError("Please log in to submit your nomination — your details are saved.");
      return;
    }

    setIsWorking(true);
    try {
      const res = await createNominationRequest(token, {
        address: address.trim(),
        lat: pin?.lat,
        lng: pin?.lng,
        notes: notes.trim() || undefined,
        photoUrl: photoUrl.trim() || undefined,
      });
      setXpAwarded(res.xpAwarded ?? 0);
      setSubmitted(true);
    } catch (err) {
      setStepError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsWorking(false);
    }
  }

  function resetForm() {
    setStep(1);
    setAddress("");
    setPin(null);
    setNotes("");
    setPhotoUrl("");
    setStepError(null);
    setSubmitted(false);
    setXpAwarded(0);
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-[1400px] px-6 py-8">
        <div className="mx-auto max-w-2xl rounded-2xl card-glass p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green/15 text-green">
            <CheckIcon width={26} height={26} />
          </span>
          <h1 className="mt-4 text-[22px] font-bold text-ink">Nomination submitted!</h1>
          <p className="mt-1.5 text-[14px] text-muted">
            Thanks for helping grow the map. {address} is now pending review.
          </p>
          {xpAwarded > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-[12.5px] font-semibold text-gold">
              <StarIcon width={13} height={13} /> +{xpAwarded} XP awarded
            </p>
          )}
          <button
            onClick={resetForm}
            className="mt-6 rounded-lg border border-border px-5 py-2.5 text-[13.5px] font-medium text-ink hover:bg-panel"
          >
            Nominate Another Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold text-ink">Nominate a Home</h1>
            <p className="mt-1 text-[14px] text-muted">
              Step {step} of 3 —{" "}
              {step === 1 ? "Where is the home?" : step === 2 ? "Tell us more" : "Review & submit"}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-[12px] font-semibold text-gold">
            <StarIcon width={13} height={13} />
            +50 XP for valid nomination
          </span>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-panel-2">
          <div
            className="h-full holiday-gradient transition-all"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {step === 1 && (
          <>
            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-green/30 bg-green/10 px-4 py-3 text-[13px] text-ink">
              <WarningIcon width={16} height={16} className="mt-0.5 shrink-0 text-green" />
              <span>
                Anyone can nominate any house — your own or someone else&apos;s. You don&apos;t
                need to know the owner!
              </span>
            </div>

            <p className="mt-6 text-[13px] font-medium text-muted">
              Drop a pin on the map or enter the address below
            </p>

            <div className="mt-2 h-56 overflow-hidden rounded-xl border border-border">
              <HuntMap
                center={pin ? [pin.lat, pin.lng] : DEFAULT_CENTER}
                zoom={pin ? 14 : 10}
                onMapClick={handleMapClick}
                draftPin={pin}
              />
            </div>
            {!pin && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-muted-2">
                <PinIcon width={13} height={13} /> Tap anywhere on the map to drop a pin
              </p>
            )}

            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Or type the address..."
              className="mt-4 w-full rounded-lg border border-border bg-panel px-4 py-3 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            {stepError && (
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300">
                <WarningIcon width={14} height={14} /> {stepError}
              </p>
            )}

            <button
              onClick={goNextFromStep1}
              disabled={isWorking}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg holiday-gradient py-3 text-[14px] font-semibold text-white shadow-[0_0_18px_rgba(220,38,38,0.3)] transition hover:brightness-110 disabled:opacity-60"
            >
              {isWorking ? "Locating…" : "Next"}
              <ArrowRightIcon width={16} height={16} />
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <label className="mt-6 block text-[13px] font-medium text-muted">
              Notes for reviewers <span className="text-muted-2 font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe the decorations, best viewing time, etc."
              rows={4}
              className="mt-1.5 w-full resize-none rounded-lg border border-border bg-panel px-4 py-3 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <label className="mt-4 block text-[13px] font-medium text-muted">
              Photo URL <span className="text-muted-2 font-normal">(optional)</span>
            </label>
            <input
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-border bg-panel px-4 py-3 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
            />

            <div className="mt-4 flex items-center gap-2.5">
              <button
                onClick={() => setStep(1)}
                className="flex-1 rounded-lg border border-border py-3 text-[14px] font-medium text-ink hover:bg-panel"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg holiday-gradient py-3 text-[14px] font-semibold text-white shadow-[0_0_18px_rgba(220,38,38,0.3)] transition hover:brightness-110"
              >
                Next
                <ArrowRightIcon width={16} height={16} />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="mt-6 rounded-xl border border-border bg-panel-2/60 p-4">
              <p className="text-[13px] font-semibold text-ink">Review your nomination</p>
              <dl className="mt-3 space-y-2 text-[13px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-2">Address</dt>
                  <dd className="text-right text-ink">{address || "—"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-2">Pin location</dt>
                  <dd className="text-right text-ink">
                    {pin ? `${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}` : "Not dropped"}
                  </dd>
                </div>
                {notes && (
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted-2">Notes</dt>
                    <dd className="text-right text-ink">{notes}</dd>
                  </div>
                )}
                {photoUrl && (
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted-2">Photo</dt>
                    <dd className="truncate text-right text-ink">{photoUrl}</dd>
                  </div>
                )}
              </dl>
            </div>

            {!user && (
              <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-amber-300/90">
                <WarningIcon width={14} height={14} /> You&apos;ll need to log in to submit — your
                answers will be kept.
              </p>
            )}

            {stepError && (
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-300">
                <WarningIcon width={14} height={14} /> {stepError}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2.5">
              <button
                onClick={() => setStep(2)}
                className="flex-1 rounded-lg border border-border py-3 text-[14px] font-medium text-ink hover:bg-panel"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isWorking}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg holiday-gradient py-3 text-[14px] font-semibold text-white shadow-[0_0_18px_rgba(220,38,38,0.3)] transition hover:brightness-110 disabled:opacity-60"
              >
                {isWorking ? "Submitting…" : user ? "Submit Nomination" : "Log In & Submit"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}