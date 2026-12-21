/**
 * Permission rules (pure, no I/O, unit tested).
 *
 * Two levels only:
 * - everyone with the group code can read everything;
 * - a host (host code on this device, or admin) can change everything.
 */

export type RulesViewer = { admin: boolean; groupPass: boolean; hostPass: boolean };

/** Writes that change money or the schedule are only allowed while the month is open. */
export function canWriteMonth(viewer: RulesViewer, monthStatus: string): boolean {
  return viewer.hostPass && monthStatus === "open";
}

/** Host-only actions that do not depend on the month (group members, month creation). */
export function canManageGroup(viewer: RulesViewer): boolean {
  return viewer.hostPass;
}

export type QrKind = "host" | "payer";

/**
 * Who may see a QR:
 * - "host" QR (where people pay the session host): everyone with the group code;
 * - "payer" QR (where the host refunds someone who paid): hosts only.
 */
export function canSeeQr(viewer: RulesViewer, kind: QrKind): boolean {
  if (kind === "host") return viewer.groupPass || viewer.hostPass;
  return viewer.hostPass;
}
