// Preset themes an admin can assign to an event. Keep this list in sync with
// THEMES in backend/src/controllers/eventController.js.
export const THEME_OPTIONS = [
  "christmas",
  "halloween",
  "thanksgiving",
  "easter",
  "generic",
] as const;

export type ThemeKey = (typeof THEME_OPTIONS)[number];

export type ThemeTokens = {
  label: string;
  red: string;
  green: string;
  purple: string;
  gold: string;
  goldSoft: string;
  gradA: string;
  gradB: string;
  gradC: string;
  softA: string;
  softB: string;
  softC: string;
};

export const THEME_PRESETS: Record<ThemeKey, ThemeTokens> = {
  christmas: {
    label: "Christmas",
    red: "#dc2626",
    green: "#16a34a",
    purple: "#7c3aed",
    gold: "#f3ad2f",
    goldSoft: "#ffd477",
    gradA: "#c91d19",
    gradB: "#a75d24",
    gradC: "#08752e",
    softA: "rgba(220,38,38,.16)",
    softB: "rgba(124,58,237,.13)",
    softC: "rgba(22,163,74,.16)",
  },
  halloween: {
    label: "Halloween",
    red: "#ea580c",
    green: "#16a34a",
    purple: "#6d28d9",
    gold: "#f59e0b",
    goldSoft: "#fbbf24",
    gradA: "#f97316",
    gradB: "#7c2d12",
    gradC: "#4c1d95",
    softA: "rgba(249,115,22,.18)",
    softB: "rgba(109,40,217,.16)",
    softC: "rgba(17,24,39,.22)",
  },
  thanksgiving: {
    label: "Thanksgiving",
    red: "#b45309",
    green: "#65a30d",
    purple: "#7c3aed",
    gold: "#d97706",
    goldSoft: "#fbbf24",
    gradA: "#b45309",
    gradB: "#92400e",
    gradC: "#65a30d",
    softA: "rgba(180,83,9,.16)",
    softB: "rgba(101,163,13,.13)",
    softC: "rgba(217,119,6,.14)",
  },
  easter: {
    label: "Easter",
    red: "#ec4899",
    green: "#22c55e",
    purple: "#a855f7",
    gold: "#facc15",
    goldSoft: "#fde68a",
    gradA: "#f472b6",
    gradB: "#a78bfa",
    gradC: "#5eead4",
    softA: "rgba(236,72,153,.16)",
    softB: "rgba(168,85,247,.13)",
    softC: "rgba(34,197,94,.14)",
  },
  generic: {
    label: "Generic / Year-round",
    red: "#dc2626",
    green: "#16a34a",
    purple: "#7c3aed",
    gold: "#f3ad2f",
    goldSoft: "#ffd477",
    gradA: "#dc2626",
    gradB: "#7c3aed",
    gradC: "#16a34a",
    softA: "rgba(220,38,38,.14)",
    softB: "rgba(124,58,237,.12)",
    softC: "rgba(22,163,74,.14)",
  },
};

export function themeToCssVars(theme: ThemeKey): Record<string, string> {
  const t = THEME_PRESETS[theme] ?? THEME_PRESETS.christmas;
  return {
    "--color-red": t.red,
    "--color-green": t.green,
    "--color-purple": t.purple,
    "--color-gold": t.gold,
    "--color-gold-soft": t.goldSoft,
    "--theme-grad-a": t.gradA,
    "--theme-grad-b": t.gradB,
    "--theme-grad-c": t.gradC,
    "--theme-soft-a": t.softA,
    "--theme-soft-b": t.softB,
    "--theme-soft-c": t.softC,
  };
}