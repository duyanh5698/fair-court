import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const groups = pgTable("groups", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  // No longer read: every page follows the colour chosen on the device. Kept so no migration is needed
  accent: text("accent").notNull().default("green"),
  pinHash: text("pin_hash").notNull(),
  hostPinHash: text("host_pin_hash").notNull(),
  /** Set by the admin: not listed on the home page. The group itself stays open to people with its link and code. */
  hidden: boolean("hidden").notNull().default(false),
  createdAt: createdAt(),
});

export const members = pgTable(
  "members",
  {
    id: id(),
    groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** "nam" | "nu" */
    gender: text("gender").notNull(),
    active: boolean("active").notNull().default(true),
    /** Which QR a guest sees when paying this member: "image" | "bank" */
    qrSource: text("qr_source"),
    /** Optional bank account for VietQR (bank code, account number, account holder) */
    bankCode: text("bank_code"),
    bankAccount: text("bank_account"),
    bankHolder: text("bank_holder"),
    createdAt: createdAt(),
  },
  (t) => [unique("members_group_name").on(t.groupId, t.name)],
);

/** kind: "host" (receives fees) | "payer" (receives refunds). One image per member per kind. */
export const memberQrCodes = pgTable(
  "member_qr_codes",
  {
    id: id(),
    memberId: uuid("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    /** data URL (compact JPEG/PNG/WebP), null when the member chose a bank account instead */
    image: text("image"),
    version: integer("version").notNull().default(1),
    createdAt: createdAt(),
  },
  (t) => [unique("member_qr_codes_member_kind").on(t.memberId, t.kind)],
);

export const months = pgTable(
  "months",
  {
    id: id(),
    groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    month: integer("month").notNull(),
    maleFee: integer("male_fee").notNull(),
    femaleFee: integer("female_fee").notNull(),
    courtFeeDefault: integer("court_fee_default").notNull(),
    /** "fixed" (as the sheet) | "actual" */
    feeMode: text("fee_mode").notNull().default("fixed"),
    /** "host" | "split" | "none" */
    shortfallMode: text("shortfall_mode").notNull().default("host"),
    hostMemberId: uuid("host_member_id").references(() => members.id, { onDelete: "set null" }),
    /** "open" | "settled" */
    status: text("status").notNull().default("open"),
    createdAt: createdAt(),
  },
  (t) => [unique("months_group_ym").on(t.groupId, t.year, t.month)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    monthId: uuid("month_id").notNull().references(() => months.id, { onDelete: "cascade" }),
    playDate: date("play_date").notNull(),
    /** When they play: "19:00–21:00", or "19:00" (see lib/play-time.ts) */
    timeLabel: text("time_label"),
    courtName: text("court_name"),
    courtFee: integer("court_fee").notNull(),
    /** How this session is shared: "equal" (one price) or "gender" (one price for men, one for women) */
    splitMode: text("split_mode").notNull().default("equal"),
    /** What a man / a woman pays for this session (equal: both are the same price) */
    maleFee: integer("male_fee").notNull().default(40000),
    femaleFee: integer("female_fee").notNull().default(30000),
    hostMemberId: uuid("host_member_id").references(() => members.id, { onDelete: "set null" }),
    /** "planned" | "played" | "cancelled" */
    status: text("status").notNull().default("planned"),
    /** Last day to settle with the host. Null until the host asks people to pay. */
    paymentDue: date("payment_due"),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_month_idx").on(t.monthId)],
);

export const attendances = pgTable(
  "attendances",
  {
    sessionId: uuid("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.memberId] })],
);

export const expenses = pgTable(
  "expenses",
  {
    id: id(),
    monthId: uuid("month_id").notNull().references(() => months.id, { onDelete: "cascade" }),
    /** null = month-wide (spread over sessions by attendance) */
    sessionId: uuid("session_id").references(() => sessions.id, { onDelete: "cascade" }),
    purchasedOn: date("purchased_on").notNull(),
    title: text("title").notNull(),
    /** "cau" | "san" | "nuoc" | "khac" */
    category: text("category").notNull().default("cau"),
    quantity: integer("quantity").notNull().default(1),
    unitPrice: integer("unit_price").notNull(),
    amount: integer("amount").notNull(),
    /** null until the payer is known (imported rows) */
    payerMemberId: uuid("payer_member_id").references(() => members.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
  },
  (t) => [index("expenses_month_idx").on(t.monthId)],
);

export const feePayments = pgTable(
  "fee_payments",
  {
    id: id(),
    monthId: uuid("month_id").notNull().references(() => months.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
    /** Positive: this member paid the session's host. Negative: the host paid this member back. */
    amount: integer("amount").notNull(),
    /** "confirmed" (marked by a host) | "reported" (older versions: the member said so) */
    status: text("status").notNull().default("reported"),
    /** The session's host, on the other side of the transfer */
    confirmedByMemberId: uuid("confirmed_by_member_id").references(() => members.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [unique("fee_payments_session_member").on(t.sessionId, t.memberId)],
);

export const transfers = pgTable("transfers", {
  id: id(),
  monthId: uuid("month_id").notNull().references(() => months.id, { onDelete: "cascade" }),
  fromMemberId: uuid("from_member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  toMemberId: uuid("to_member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  /** "pending" | "sent" | "confirmed" */
  status: text("status").notNull().default("pending"),
  createdAt: createdAt(),
});

export const activityLogs = pgTable(
  "activity_logs",
  {
    id: id(),
    groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    actorName: text("actor_name").notNull(),
    action: text("action").notNull(),
    detail: text("detail"),
    createdAt: createdAt(),
  },
  (t) => [index("activity_group_idx").on(t.groupId)],
);
