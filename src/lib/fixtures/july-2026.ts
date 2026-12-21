import type { LedgerExpense, LedgerMember, LedgerSession } from "../ledger.ts";

/**
 * Sheet "Thang 7-2026" of chi-phi-cau-long-thang7-2026.xlsx.
 * The file has no hosts and no payers: the test-only assumptions are marked below.
 */
export const JULY_MEMBERS: LedgerMember[] = [
  { id: "minh", gender: "nam" },
  { id: "hung", gender: "nam" },
  { id: "tuan", gender: "nam" },
  { id: "lan", gender: "nu" },
  { id: "hoa", gender: "nu" },
  { id: "trang", gender: "nu" },
];

const DATES = ["01/07", "03/07", "06/07", "08/07", "10/07", "13/07", "15/07", "17/07", "20/07", "22/07", "24/07", "27/07", "29/07", "31/07"];

// x marks per session column D..Q, one row per member (same order as JULY_MEMBERS)
const ATTEND: Record<string, number[]> = {
  minh: [0, 1, 2, 4, 5, 7, 9, 11, 13],
  hung: [0, 2, 3, 5, 6, 8, 10, 12],
  tuan: [1, 3, 4, 6, 9, 11],
  lan: [0, 2, 5, 7, 10, 13],
  hoa: [1, 4, 6, 8, 11],
  trang: [3, 5, 9, 12],
};

/** TEST ASSUMPTION: Minh hosts every session (the file has no host). */
const HOST = "minh";

export const JULY_SESSIONS: LedgerSession[] = DATES.map((date, index) => ({
  id: `s${date.replace("/", "")}`,
  courtFee: 120000,
  hostId: HOST,
  status: "played",
  attendeeIds: JULY_MEMBERS.filter((m) => ATTEND[m.id].includes(index)).map((m) => m.id),
}));

/**
 * The file's two shuttle purchases (2 × 210.000 on 06/07, 1 × 215.000 on 20/07).
 * TEST ASSUMPTION: Hùng paid both.
 */
export const JULY_EXPENSES: LedgerExpense[] = [
  { id: "cau-0706", amount: 420000, payerId: "hung", sessionId: null },
  { id: "cau-2007", amount: 215000, payerId: "hung", sessionId: null },
];
