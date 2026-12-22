/**
 * Colours the interface can be tinted with; `swatch` is the dot in the picker.
 * Each device picks its own (green until then). The CSS for every palette lives
 * in globals.css, keyed by these ids. Money colors (dư xanh, nợ đỏ) never change.
 */
export const ACCENTS = [
  { id: "green", label: "Xanh lá", swatch: "#17C58B" },
  { id: "lime", label: "Xanh nõn chuối", swatch: "#84CC16" },
  { id: "teal", label: "Xanh ngọc", swatch: "#14B8A6" },
  { id: "cyan", label: "Xanh lơ", swatch: "#06B6D4" },
  { id: "sky", label: "Xanh biển", swatch: "#0EA5E9" },
  { id: "blue", label: "Xanh dương", swatch: "#3B82F6" },
  { id: "indigo", label: "Chàm", swatch: "#6366F1" },
  { id: "violet", label: "Tím", swatch: "#8B5CF6" },
  { id: "purple", label: "Tím than", swatch: "#A855F7" },
  { id: "fuchsia", label: "Tím hồng", swatch: "#D946EF" },
  { id: "pink", label: "Hồng", swatch: "#EC4899" },
  { id: "rose", label: "Hồng đào", swatch: "#F43F5E" },
  { id: "orange", label: "Cam", swatch: "#F97316" },
  { id: "amber", label: "Vàng hổ phách", swatch: "#F59E0B" },
  { id: "slate", label: "Xám", swatch: "#64748B" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

/** localStorage key for the device's own choice; absent means the default green. */
export const ACCENT_STORAGE_KEY = "accent";

export function isAccentId(value: unknown): value is AccentId {
  return ACCENTS.some((a) => a.id === value);
}
