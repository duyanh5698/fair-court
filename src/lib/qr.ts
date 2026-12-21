/** URL of a member's uploaded QR image, versioned so browsers refetch after a change. */
export function qrImageUrl(slug: string, memberId: string, version: number | undefined): string | null {
  return version ? `/t/${slug}/qr/${memberId}?v=${version}` : null;
}

export type QrSource = "image" | "bank";

export function isQrSource(value: unknown): value is QrSource {
  return value === "image" || value === "bank";
}

/**
 * The QR others scan for a member: their pick when it is available,
 * otherwise whichever exists (uploaded image first).
 */
export function effectiveQrSource(
  member: { qrSource: string | null; bankCode: string | null; bankAccount: string | null },
  hasImage: boolean,
): QrSource | null {
  const hasBank = !!member.bankCode && !!member.bankAccount;
  if (member.qrSource === "bank" && hasBank) return "bank";
  if (member.qrSource === "image" && hasImage) return "image";
  if (hasImage) return "image";
  return hasBank ? "bank" : null;
}
