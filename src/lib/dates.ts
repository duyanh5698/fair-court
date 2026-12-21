const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** Parses an ISO date (YYYY-MM-DD) as a calendar day, independent of time zone. */
function parseDay(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function dayLabel(iso: string): string {
  const date = parseDay(iso);
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${WEEKDAYS[date.getUTCDay()]}, ${dd}/${mm}`;
}

export function shortDate(iso: string): string {
  const date = parseDay(iso);
  return `${date.getUTCDate()}/${date.getUTCMonth() + 1}/${date.getUTCFullYear()}`;
}

export function dateRangeLabel(start: string, end: string): string {
  const a = parseDay(start);
  const b = parseDay(end);
  if (start === end) return `${a.getUTCDate()} tháng ${a.getUTCMonth() + 1}, ${a.getUTCFullYear()}`;
  if (a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth()) {
    return `${a.getUTCDate()} – ${b.getUTCDate()} tháng ${a.getUTCMonth() + 1}, ${a.getUTCFullYear()}`;
  }
  return `${shortDate(start)} – ${shortDate(end)}`;
}

/** Every calendar day from start to end inclusive (capped at 60 days). */
export function tripDays(start: string, end: string): string[] {
  const days: string[] = [];
  const cursor = parseDay(start);
  const last = parseDay(end);
  while (cursor <= last && days.length < 60) {
    days.push(toIso(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/** The date `days` calendar days after `iso` (before it when negative), as YYYY-MM-DD. */
export function addDays(iso: string, days: number): string {
  const date = parseDay(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** Whole calendar days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);
}

/** Today's date in Vietnam, as YYYY-MM-DD. */
export function todayInVietnam(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

/** Default date for a new entry: today when inside the trip, otherwise the closest trip day. */
export function defaultEntryDate(start: string, end: string): string {
  const today = todayInVietnam();
  if (today < start) return start;
  if (today > end) return end;
  return today;
}

/** "14:05, 02/11/2026" in Vietnam time */
export function dateTimeLabel(date: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.hour}:${parts.minute}, ${parts.day}/${parts.month}/${parts.year}`;
}

export function timeAgo(date: Date): string {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "vừa xong";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(date);
}
