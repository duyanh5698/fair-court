import assert from "node:assert/strict";
import { test } from "node:test";

import { memberChanges, type MemberDetails } from "./member-changes.ts";

const saved: MemberDetails = { name: "An", gender: "nam", active: true, bankCode: "VCB", bankAccount: "123456789", bankHolder: null };
const form = (over: Record<string, string> = {}) => {
  const values: Record<string, string> = { name: "An", gender: "nam", active: "1", bankCode: "VCB", bankAccount: "123456789", bankHolder: "", ...over };
  return (name: string) => values[name] ?? "";
};

test("nothing typed: nothing to send, an empty holder equals no holder", () => {
  assert.deepEqual(memberChanges(saved, form()), { info: false, bank: false });
});

test("only the part that changed is sent", () => {
  assert.deepEqual(memberChanges(saved, form({ active: "0" })), { info: true, bank: false });
  assert.deepEqual(memberChanges(saved, form({ bankHolder: "NGUYEN VAN AN" })), { info: false, bank: true });
  assert.deepEqual(memberChanges(saved, form({ name: "An B", bankAccount: "" })), { info: true, bank: true });
});

test("spaces inside an account number are not a change", () => {
  assert.deepEqual(memberChanges(saved, form({ bankAccount: "123 456 789" })), { info: false, bank: false });
});
