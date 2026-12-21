import assert from "node:assert/strict";
import { test } from "node:test";

import { canEditExpense, canManageSession, canSeeQrInGroup, isHostOfSession, type RulesScope, type RulesViewer } from "./rules.ts";

const viewer = (over: Partial<RulesViewer> = {}): RulesViewer => ({
  admin: false,
  groupPass: true,
  hostPass: false,
  memberId: null,
  ...over,
});

// Group: Minh hosts July 06/07 (attendees Minh, Hùng, Lan); Tuấn hosts 13/07 (Tuấn, Trang)
// Hùng paid the shuttle (month-wide), Lan paid a session expense in 06/07 (host Minh)
const scope: RulesScope = {
  months: [{ id: "m7", hostMemberId: "minh" }],
  sessions: [
    { id: "s0607", hostMemberId: "minh", attendeeIds: ["minh", "hung", "lan"] },
    { id: "s1307", hostMemberId: "tuan", attendeeIds: ["tuan", "trang"] },
  ],
  expenses: [
    { monthId: "m7", sessionId: null, payerMemberId: "hung" },
    { monthId: "m7", sessionId: "s0607", payerMemberId: "lan" },
  ],
};

test("host QR is visible to attendees of the sessions that member hosts, not to others", () => {
  const attendee = viewer({ memberId: "hung" });
  const outsider = viewer({ memberId: "lan", hostPass: true });
  assert.equal(canSeeQrInGroup(attendee, { memberId: "minh", kind: "host" }, scope), true);
  assert.equal(canSeeQrInGroup(attendee, { memberId: "tuan", kind: "host" }, scope), false, "Hùng did not attend 13/07");
  assert.equal(canSeeQrInGroup(outsider, { memberId: "tuan", kind: "host" }, scope), false);
});

test("payer QR is visible only to the host who refunds that expense", () => {
  const minhHost = viewer({ memberId: "minh", hostPass: true });
  const minhNoHostPass = viewer({ memberId: "minh", hostPass: false });
  const tuanHost = viewer({ memberId: "tuan", hostPass: true });
  // Lan paid a 06/07 expense: host of 06/07 (Minh) may see it
  assert.equal(canSeeQrInGroup(minhHost, { memberId: "lan", kind: "payer" }, scope), true);
  // Without the host PIN on this device, even the host cannot see payer QR
  assert.equal(canSeeQrInGroup(minhNoHostPass, { memberId: "lan", kind: "payer" }, scope), false);
  // Tuấn hosts 13/07 only: not the refunder of Lan's 06/07 expense
  assert.equal(canSeeQrInGroup(tuanHost, { memberId: "lan", kind: "payer" }, scope), false);
});

test("month-wide payer QR (Hùng's shuttle) is visible to the month host only", () => {
  const monthHost = viewer({ memberId: "minh", hostPass: true });
  const otherHost = viewer({ memberId: "tuan", hostPass: true });
  assert.equal(canSeeQrInGroup(monthHost, { memberId: "hung", kind: "payer" }, scope), true);
  assert.equal(canSeeQrInGroup(otherHost, { memberId: "hung", kind: "payer" }, scope), false);
});

test("everyone sees their own QR; admin sees everything; no identity sees nothing", () => {
  assert.equal(canSeeQrInGroup(viewer({ memberId: "hung" }), { memberId: "hung", kind: "payer" }, scope), true);
  assert.equal(canSeeQrInGroup(viewer({ admin: true }), { memberId: "hung", kind: "payer" }, scope), true);
  assert.equal(canSeeQrInGroup(viewer(), { memberId: "minh", kind: "host" }, scope), false);
});

test("only the session host (with host PIN) manages attendance and court fee, and only while the month is open", () => {
  const session = { hostMemberId: "minh" };
  assert.equal(canManageSession(viewer({ memberId: "minh", hostPass: true }), session, "open"), true);
  assert.equal(canManageSession(viewer({ memberId: "minh", hostPass: false }), session, "open"), false);
  assert.equal(canManageSession(viewer({ memberId: "hung", hostPass: true }), session, "open"), false);
  assert.equal(canManageSession(viewer({ memberId: "minh", hostPass: true }), session, "settled"), false);
  assert.equal(canManageSession(viewer({ admin: true }), session, "settled"), false, "month lock applies to admin too");
  assert.equal(isHostOfSession(viewer({ admin: true }), session), true);
});

test("expenses: payer may edit their own, host of the session may edit any in that session, others may not", () => {
  const month = { hostMemberId: "minh", status: "open" };
  const sessions = [{ id: "s0607", hostMemberId: "minh" }];
  const exp = { payerMemberId: "hung", sessionId: "s0607" };
  assert.equal(canEditExpense(viewer({ memberId: "hung" }), exp, { month, sessions }), true);
  assert.equal(canEditExpense(viewer({ memberId: "lan" }), exp, { month, sessions }), false);
  assert.equal(canEditExpense(viewer({ memberId: "minh", hostPass: true }), exp, { month, sessions }), true);
  assert.equal(canEditExpense(viewer({ memberId: "minh", hostPass: false }), exp, { month, sessions }), false);
  const settled = { ...month, status: "settled" };
  assert.equal(canEditExpense(viewer({ memberId: "hung" }), exp, { month: settled, sessions }), false);
  assert.equal(canEditExpense(viewer({ admin: true }), exp, { month: settled, sessions }), true);
});

test("month-wide expense: only the month host (with host PIN) edits it, besides the payer", () => {
  const month = { hostMemberId: "minh", status: "open" };
  const exp = { payerMemberId: "hung", sessionId: null };
  assert.equal(canEditExpense(viewer({ memberId: "minh", hostPass: true }), exp, { month, sessions: [] }), true);
  assert.equal(canEditExpense(viewer({ memberId: "tuan", hostPass: true }), exp, { month, sessions: [] }), false);
});
