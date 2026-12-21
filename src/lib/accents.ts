/**
 * Accent palettes the interface can be tinted with: `swatch` is the bright tone,
 * `deep` the button tone. A trip has a default (set by the admin) and each device
 * may override it; the CSS for every palette lives in globals.css, keyed by these
 * ids. Money colors (dư xanh, nợ đỏ) never change.
 */
export const ACCENTS = [
  { id: "green", label: "Xanh lá", swatch: "#17C58B", deep: "#0B7F59" },
  { id: "lime", label: "Xanh nõn chuối", swatch: "#84CC16", deep: "#4D7C0F" },
  { id: "teal", label: "Xanh ngọc", swatch: "#14B8A6", deep: "#0F766E" },
  { id: "cyan", label: "Xanh lơ", swatch: "#06B6D4", deep: "#0E7490" },
  { id: "sky", label: "Xanh biển", swatch: "#0EA5E9", deep: "#0369A1" },
  { id: "blue", label: "Xanh dương", swatch: "#3B82F6", deep: "#1D4ED8" },
  { id: "indigo", label: "Chàm", swatch: "#6366F1", deep: "#4338CA" },
  { id: "violet", label: "Tím", swatch: "#8B5CF6", deep: "#6D28D9" },
  { id: "purple", label: "Tím than", swatch: "#A855F7", deep: "#7E22CE" },
  { id: "fuchsia", label: "Tím hồng", swatch: "#D946EF", deep: "#A21CAF" },
  { id: "pink", label: "Hồng", swatch: "#EC4899", deep: "#BE185D" },
  { id: "rose", label: "Hồng đào", swatch: "#F43F5E", deep: "#BE123C" },
  { id: "orange", label: "Cam", swatch: "#F97316", deep: "#C2410C" },
  { id: "amber", label: "Vàng hổ phách", swatch: "#F59E0B", deep: "#B45309" },
  { id: "slate", label: "Xám", swatch: "#64748B", deep: "#334155" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

export const DEFAULT_ACCENT: AccentId = "green";

/** localStorage key for the device's own choice; absent means "follow the trip". */
export const ACCENT_STORAGE_KEY = "accent";

export function isAccentId(value: unknown): value is AccentId {
  return ACCENTS.some((a) => a.id === value);
}
