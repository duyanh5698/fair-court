import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { parseLegacyWorkbook } from "./legacy-parse.ts";

// The sample sheet of chi-phi-cau-long-thang7-2026.xlsx lives next to the original project.
const SAMPLE = "/Users/duyanhtorat/Project/trip-management/fair-court/chi-phi-cau-long-thang7-2026.xlsx";

test("parses the July sheet: fees, 6 members, 14 sessions, 2 purchases", { skip: !existsSync(SAMPLE) }, async () => {
  const data = await parseLegacyWorkbook(readFileSync(SAMPLE));
  assert.equal(data.year, 2026);
  assert.equal(data.month, 7);
  assert.equal(data.maleFee, 40000);
  assert.equal(data.femaleFee, 30000);
  assert.equal(data.courtFee, 120000);
  assert.equal(data.members.length, 6);
  assert.equal(data.sessionDates.length, 14);
  assert.equal(data.sessionDates[0], "2026-07-01");
  assert.equal(data.sessionDates[13], "2026-07-31");
  assert.equal(data.members.reduce((s, m) => s + m.attended.length, 0), 38);
  assert.deepEqual(
    data.purchases.map((p) => [p.date, p.quantity, p.unitPrice]),
    [
      ["2026-07-06", 2, 210000],
      ["2026-07-20", 1, 215000],
    ],
  );
});
