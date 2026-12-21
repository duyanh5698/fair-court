const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "2026-07-13" → "T2 13/07" */
export function weekdayDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAY_SHORT[d.getUTCDay()]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

/** "2026-07-13" → "13/07/2026" */
export function dateVN(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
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

export const FEE_MODE_LABEL: Record<string, string> = {
  equal: "Chia đều",
  gender: "Chia theo giới tính",
  fixed: "Chia theo giới tính",
  actual: "Chia theo chi phí thực tế",
};

export const SHORTFALL_LABEL: Record<string, string> = {
  host: "Host chịu phần thiếu",
  split: "Chia đều phần thiếu thành phụ thu",
  none: "Không xử lý trong tháng",
};

export const GENDER_LABEL: Record<string, string> = { nam: "Nam", nu: "Nữ" };
