import assert from "node:assert/strict";
import { test } from "node:test";

import {
  computeLedger,
  computeShares,
  roundDues,
  settleViaLeader,
  splitEqually,
  suggestTransfers,
  type LedgerTransaction,
} from "./settlement.ts";

const equal = (ids: string[]) => ids.map((memberId) => ({ memberId, value: 1 }));
const sum = (values: { balance: number }[]) => values.reduce((s, v) => s + v.balance, 0);

function expense(id: string, payerId: string | null, amount: number, ids: string[], fromFund = false): LedgerTransaction {
  return { id, kind: "expense", amount, payerId, paidFromFund: fromFund, splitMethod: "equal", splits: equal(ids) };
}

function contribution(id: string, payerId: string, amount: number): LedgerTransaction {
  return { id, kind: "contribution", amount, payerId, paidFromFund: false, splitMethod: "equal", splits: [] };
}

test("equal split always adds up to the amount", () => {
  const shares = splitEqually(800_000, ["a", "b", "c"]);
  assert.deepEqual([...shares.values()], [266_667, 266_667, 266_666]);
});

test("shares and exact splits", () => {
  const byShares = computeShares({ amount: 1_000_000, splitMethod: "shares", splits: [{ memberId: "a", value: 2 }, { memberId: "b", value: 1 }] });
  assert.equal(byShares.get("a"), 666_667);
  assert.equal(byShares.get("b"), 333_333);

  const exact = computeShares({ amount: 500, splitMethod: "exact", splits: [{ memberId: "a", value: 200 }, { memberId: "b", value: 300 }] });
  assert.equal(exact.get("b"), 300);
});

test("sample from chia-tien-di-choi.xlsx balances to zero", () => {
  const all = ["minh", "hung", "lan", "hoa", "tuan"];
  const { balances } = computeLedger(
    all,
    [
      expense("1", "minh", 2_400_000, all),
      expense("2", "hung", 3_000_000, all),
      expense("3", "hoa", 250_000, ["lan", "hoa"]),
      expense("4", "minh", 600_000, ["minh", "hung", "lan", "tuan"]),
      expense("5", "lan", 1_500_000, all),
      expense("6", "tuan", 800_000, ["minh", "hung", "tuan"]),
    ],
    [],
    null,
  );
  assert.equal(sum(balances), 0);
  assert.equal(balances.find((b) => b.memberId === "lan")?.balance, -155_000);
  assert.equal(balances.find((b) => b.memberId === "minh")?.balance, 1_203_333);
});

test("fund leftover is owed back by the leader who holds the fund", () => {
  const members = ["a", "b", "c"];
  const transactions = [
    contribution("c1", "a", 1_000_000),
    contribution("c2", "b", 1_000_000),
    contribution("c3", "c", 1_000_000),
    expense("e1", null, 2_400_000, members, true),
    expense("e2", "b", 600_000, ["b", "c"]),
  ];
  const { balances, fund } = computeLedger(members, transactions, [], "a");
  assert.equal(fund.remaining, 600_000);
  assert.deepEqual(
    balances.map((b) => b.balance),
    [-400_000, 500_000, -100_000],
  );

  // Recording the suggested transfers settles everyone to zero
  const transfers = suggestTransfers(balances);
  assert.ok(transfers.length <= members.length - 1);
  const after = computeLedger(members, transactions, transfers, "a");
  assert.ok(after.balances.every((b) => b.balance === 0));
});

test("settling through the leader brings everyone, leader included, to zero", () => {
  const all = ["minh", "hung", "lan", "hoa", "tuan"];
  const transactions = [
    expense("1", "minh", 2_400_000, all),
    expense("2", "hung", 3_000_000, all),
    expense("3", "hoa", 250_000, ["lan", "hoa"]),
    expense("4", "lan", 1_500_000, all),
  ];
  const { balances } = computeLedger(all, transactions, [], null);
  const transfers = settleViaLeader(roundDues(balances, "hung"), "hung");

  // Nobody pays anyone except through Hùng
  assert.ok(transfers.every((t) => t.fromId === "hung" || t.toId === "hung"));
  // Members who owe come first
  assert.equal(transfers[0].toId, "hung");

  // Transfers are in whole thousands; what is left is under 500 đ each and rounds away
  assert.ok(transfers.every((t) => t.amount % 1000 === 0));
  const after = computeLedger(all, transactions, transfers, null);
  assert.ok(after.balances.every((b) => Math.abs(b.balance) < 1000));
  assert.ok(roundDues(after.balances, "hung").every((b) => b.due === 0));
});

test("dues round to 1.000 đ, the leader takes the odd amounts and they still add up to zero", () => {
  const all = ["a", "b", "c"];
  const { balances } = computeLedger(all, [expense("1", "a", 100_000, all)], [], null);
  // a +66.667, b −33.333, c −33.334
  const dues = roundDues(balances, "a");
  assert.deepEqual(
    dues.map((b) => [b.memberId, b.due]),
    [
      ["a", 66_000],
      ["b", -33_000],
      ["c", -33_000],
    ],
  );
  assert.equal(dues.reduce((s, b) => s + b.due, 0), 0);
});
