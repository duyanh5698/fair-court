import assert from "node:assert/strict";
import { test } from "node:test";

import { logActionLabel, logDetail } from "./log-text.ts";
import { formatVND } from "./money.ts";

test("log lines read as Vietnamese, not as codes", () => {
  assert.equal(logActionLabel("attendance.save"), "đã lưu điểm danh");
  assert.equal(logActionLabel("something.new"), "something.new");
  assert.equal(logDetail("attendance.save", "2026-12-01: 8 người"), "01/12/2026: 8 người");
  assert.equal(logDetail("month.create", "2026-12"), "12/2026");
  assert.equal(logDetail("expense.create", "Cầu 2026 · 30000"), `Cầu 2026 · ${formatVND(30000)}`);
  assert.equal(logDetail("transfer.mark", "An → Lan · 2026-12-21 · 20000"), `An → Lan · 21/12/2026 · ${formatVND(20000)}`);
  assert.equal(logDetail("qr.upload", "host · Nam"), "QR nhận phí · Nam");
});
