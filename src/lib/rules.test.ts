import assert from "node:assert/strict";
import { test } from "node:test";

import { canManageGroup, canSeeQr, canWriteMonth, type RulesViewer } from "./rules.ts";

const reader: RulesViewer = { admin: false, groupPass: true, hostPass: false };
const host: RulesViewer = { admin: false, groupPass: true, hostPass: true };
const admin: RulesViewer = { admin: true, groupPass: true, hostPass: true };
const stranger: RulesViewer = { admin: false, groupPass: false, hostPass: false };

test("only hosts (and admin) can write, and only while the month is open", () => {
  assert.equal(canWriteMonth(reader, "open"), false);
  assert.equal(canWriteMonth(host, "open"), true);
  assert.equal(canWriteMonth(admin, "open"), true);
  assert.equal(canWriteMonth(host, "settled"), false, "locked month is read-only, even for hosts");
  assert.equal(canWriteMonth(stranger, "open"), false);
});

test("group management is host-only", () => {
  assert.equal(canManageGroup(reader), false);
  assert.equal(canManageGroup(host), true);
});

test("host QR is visible to everyone with the group code; payer QR only to hosts", () => {
  assert.equal(canSeeQr(reader, "host"), true);
  assert.equal(canSeeQr(reader, "payer"), false);
  assert.equal(canSeeQr(host, "payer"), true);
  assert.equal(canSeeQr(stranger, "host"), false);
});
