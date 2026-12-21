import "server-only";

import { canSeeQr, type QrKind } from "@/lib/rules";
import type { Viewer } from "@/server/access";

export { canSeeQr };
export type { QrKind };

/** Convenience wrapper: the QR route and pages ask with the viewer object. */
export function viewerCanSeeQr(viewer: Viewer, kind: QrKind): boolean {
  return canSeeQr(viewer, kind);
}
