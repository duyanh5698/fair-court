import { parseMoneyInput } from "./money";

export function formStr(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** The money columns are 32-bit integers */
export const MAX_AMOUNT = 2_147_483_647;

/** Money field: "150k", "2.400.000", "1tr2". Returns null when empty or unparseable. */
export function formMoney(formData: FormData, key: string): number | null {
  const raw = formStr(formData, key);
  if (!raw) return null;
  const amount = parseMoneyInput(raw);
  return amount !== null && amount <= MAX_AMOUNT ? amount : null;
}

export function formInt(formData: FormData, key: string): number | null {
  const raw = formStr(formData, key);
  if (!/^-?\d+$/.test(raw)) return null;
  return Number(raw);
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isPin(value: string): boolean {
  return /^\d{6}$/.test(value);
}

export function parseYm(ym: string): { year: number; month: number } | null {
  const match = ym.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

export function ymLabel(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/** "Tháng 7/2026" */
export function monthTitle(year: number, month: number): string {
  return `Tháng ${month}/${year}`;
}

export type SplitMode = "equal" | "gender" | "total";

/**
 * Reads the fee split chosen on a month form.
 * - "equal": one price for everyone (field `price`), stored as the same amount for men and women;
 * - "gender": a price for men and one for women (fields `maleFee`, `femaleFee`).
 */
export function readSplit(formData: FormData): { ok: true; mode: SplitMode; maleFee: number; femaleFee: number } | { ok: false; fieldErrors: Record<string, string> } {
  const raw = formStr(formData, "split");
  const mode: SplitMode = raw === "gender" ? "gender" : raw === "total" ? "total" : "equal";
  // Total split: the session's own spending decides the amounts, no prices to type
  if (mode === "total") return { ok: true, mode, maleFee: 0, femaleFee: 0 };
  if (mode === "equal") {
    const price = formMoney(formData, "price");
    if (price === null || price < 0) return { ok: false, fieldErrors: { price: "Nhập số tiền, ví dụ 40k." } };
    return { ok: true, mode, maleFee: price, femaleFee: price };
  }
  const maleFee = formMoney(formData, "maleFee");
  const femaleFee = formMoney(formData, "femaleFee");
  const fieldErrors: Record<string, string> = {};
  if (maleFee === null || maleFee < 0) fieldErrors.maleFee = "Nhập số tiền, ví dụ 40k.";
  if (femaleFee === null || femaleFee < 0) fieldErrors.femaleFee = "Nhập số tiền, ví dụ 30k.";
  if (maleFee === null || femaleFee === null || Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, mode, maleFee, femaleFee };
}
