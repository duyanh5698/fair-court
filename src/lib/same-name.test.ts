import assert from "node:assert/strict";
import { test } from "node:test";

import { sameName } from "./same-name.ts";

test("the name counts, not how it was typed", () => {
  assert.equal(sameName("Cầu lông thứ 2-4-6", "Cầu lông thứ 2-4-6"), true);
  assert.equal(sameName("  cầu  lông thứ 2-4-6 ", "Cầu lông thứ 2-4-6"), true);
  assert.equal(sameName("Cầu lông".normalize("NFD"), "Cầu lông"), true);
});

test("a part of the name, another name or nothing is not enough", () => {
  assert.equal(sameName("Cầu lông", "Cầu lông thứ 2-4-6"), false);
  assert.equal(sameName("Cau long", "Cầu lông"), false);
  assert.equal(sameName("", ""), false);
});
