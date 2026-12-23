/** "19:00" as sent by the time picker */
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

type PlayTime = { ok: true; label: string | null } | { ok: false; field: "startTime" | "endTime"; error: string };

/** Turns the start and end fields into the text saved with a session: "19:00–21:00", or "19:00" without an end. */
export function readPlayTime(start: string, end: string, required: boolean): PlayTime {
  if (!start) {
    if (required || end) return { ok: false, field: "startTime", error: "Chọn giờ bắt đầu." };
    return { ok: true, label: null };
  }
  if (!CLOCK.test(start)) return { ok: false, field: "startTime", error: "Giờ bắt đầu không hợp lệ." };
  if (!end) return { ok: true, label: start };
  if (!CLOCK.test(end)) return { ok: false, field: "endTime", error: "Giờ kết thúc không hợp lệ." };
  // Zero-padded clocks compare as text; midnight is the end of the evening
  if (end <= start && end !== "00:00") return { ok: false, field: "endTime", error: "Phải sau giờ bắt đầu." };
  return { ok: true, label: `${start}–${end}` };
}

/** The other way round, to fill the fields again. Times typed by hand in older versions have spaces: "19:30 – 21:30". */
export function splitPlayTime(label: string | null | undefined): { start: string; end: string } {
  const [start = "", end = ""] = (label ?? "").trim().split(/\s*[–-]\s*/);
  return CLOCK.test(start) ? { start, end: CLOCK.test(end) ? end : "" } : { start: "", end: "" };
}
