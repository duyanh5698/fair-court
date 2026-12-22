import { formatVND } from "./money.ts";

const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "2026-07-13" → "T2 13/07" */
export function weekdayDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAY_SHORT[d.getUTCDay()]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

/** "T2 13/07, 19:00–21:00", or just the day when no time was entered */
export function sessionWhen(session: { playDate: string; timeLabel: string | null }): string {
  const day = weekdayDate(session.playDate);
  return session.timeLabel ? `${day}, ${session.timeLabel}` : day;
}

/** What one person pays for a session, in words (each session has its own split) */
export function perPersonLabel(
  session: { splitMode: string; maleFee: number; femaleFee: number },
  day: { dayCost: number; attendeeCount: number },
): string {
  if (session.splitMode === "total") return day.attendeeCount ? `${formatVND(Math.round(day.dayCost / day.attendeeCount))} mỗi người` : "—";
  if (session.splitMode === "gender") return `Nam ${formatVND(session.maleFee)} · Nữ ${formatVND(session.femaleFee)}`;
  return `${formatVND(session.maleFee)} mỗi người`;
}

export const STATUS_LABEL: Record<string, string> = {
  planned: "Dự kiến",
  played: "Đã chơi",
  cancelled: "Đã huỷ",
};

export const CATEGORY_LABEL: Record<string, string> = {
  cau: "Dụng cụ",
  san: "Sân",
  nuoc: "Đồ uống",
  doan: "Đồ ăn",
  khac: "Khác",
};

export const SHORTFALL_LABEL: Record<string, string> = {
  host: "Host chịu phần thiếu",
  split: "Chia đều phần thiếu thành phụ thu",
  none: "Không xử lý trong tháng",
};

export const GENDER_LABEL: Record<string, string> = { nam: "Nam", nu: "Nữ" };
