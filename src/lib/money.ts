const vndFormatter = new Intl.NumberFormat("vi-VN");

export function formatVND(amount: number): string {
  // Non-breaking space keeps "đ" on the same line as the number
  return `${vndFormatter.format(amount)} đ`;
}

export function formatSignedVND(amount: number): string {
  if (amount === 0) return formatVND(0);
  const sign = amount > 0 ? "+" : "−";
  return `${sign}${formatVND(Math.abs(amount))}`;
}

const UNIT_MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  n: 1_000,
  tr: 1_000_000,
  m: 1_000_000,
  ty: 1_000_000_000,
};

/**
 * Parses quick money input: "150k" → 150000, "1tr2" → 1200000,
 * "1.5m" → 1500000, "2.400.000" → 2400000. Returns null when unparseable.
 */
export function parseMoneyInput(raw: string): number | null {
  const text = raw.trim().toLowerCase().replace(/\s+/g, "").replace(/đ$/, "");
  if (!text) return null;

  const shorthand = text.match(/^(\d+(?:[.,]\d+)?)(k|n|tr|m|ty)(\d*)$/);
  if (shorthand) {
    const [, base, unit, tail] = shorthand;
    const multiplier = UNIT_MULTIPLIERS[unit];
    let value = Number(base.replace(",", ".")) * multiplier;
    if (tail) value += Number(`0.${tail}`) * multiplier;
    return Math.round(value);
  }

  if (/^\d{1,3}([.,]\d{3})+$/.test(text) || /^\d+$/.test(text)) {
    return Number(text.replace(/[.,]/g, ""));
  }

  return null;
}
