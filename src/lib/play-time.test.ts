import assert from "node:assert/strict";
import { test } from "node:test";

import { readPlayTime, splitPlayTime } from "./play-time.ts";

test("start and end become one label and split back", () => {
  assert.deepEqual(readPlayTime("19:00", "21:30", true), { ok: true, label: "19:00–21:30" });
  assert.deepEqual(splitPlayTime("19:00–21:30"), { start: "19:00", end: "21:30" });
  assert.deepEqual(readPlayTime("19:00", "", true), { ok: true, label: "19:00" });
  assert.deepEqual(splitPlayTime("19:00"), { start: "19:00", end: "" });
  assert.deepEqual(splitPlayTime(null), { start: "", end: "" });
});

test("times typed by hand in older versions still fill the fields", () => {
  assert.deepEqual(splitPlayTime("19:30 – 21:30"), { start: "19:30", end: "21:30" });
  assert.deepEqual(splitPlayTime("19:30 - 21:30"), { start: "19:30", end: "21:30" });
  assert.deepEqual(splitPlayTime("19h30"), { start: "", end: "" });
});

test("a missing start is refused only where it is required, or when there is an end", () => {
  assert.deepEqual(readPlayTime("", "", false), { ok: true, label: null });
  assert.equal(readPlayTime("", "", true).ok, false);
  assert.equal(readPlayTime("", "21:00", false).ok, false);
});

test("the end must come after the start; midnight counts as the end of the day", () => {
  assert.equal(readPlayTime("19:00", "18:00", true).ok, false);
  assert.equal(readPlayTime("19:00", "19:00", true).ok, false);
  assert.deepEqual(readPlayTime("22:00", "00:00", true), { ok: true, label: "22:00–00:00" });
  assert.equal(readPlayTime("25:00", "", true).ok, false);
});
