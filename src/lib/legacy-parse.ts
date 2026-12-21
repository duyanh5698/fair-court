import ExcelJS from "exceljs";

export type LegacyMonth = {
  year: number;
  month: number;
  maleFee: number;
  femaleFee: number;
  courtFee: number;
  members: { name: string; gender: "nam" | "nu"; attended: number[] }[];
  /** Column index (0-based among the session columns) → dd/mm */
  sessionDates: string[];
  purchases: { date: string; quantity: number; unitPrice: number }[];
};

const LEGACY_TITLE = /(\d{1,2})-(\d{4})/;

function cellText(value: ExcelJS.CellValue | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "text" in value) return String(value.text).trim();
  if (typeof value === "object" && "result" in value) return String(value.result ?? "").trim();
  return String(value).trim();
}

function cellNumber(value: ExcelJS.CellValue | undefined): number {
  const text = cellText(value);
  const n = Number(text.replace(/[.,\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/**
 * Reads the monthly sheet of chi-phi-cau-long-thang7-2026.xlsx (layout described in PLANNER.md §1.5).
 * Attendance columns D..Q, members rows 10..19, purchases rows 25..30.
 */
export async function parseLegacyWorkbook(buffer: Buffer | ArrayBuffer): Promise<LegacyMonth> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as ArrayBuffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("File không có sheet nào.");
  const titleMatch = sheet.name.match(LEGACY_TITLE);
  if (!titleMatch) throw new Error(`Tên sheet "${sheet.name}" phải có dạng "Thang 7-2026".`);
  const month = Number(titleMatch[1]);
  const year = Number(titleMatch[2]);

  const maleFee = cellNumber(sheet.getCell("F4").value);
  const femaleFee = cellNumber(sheet.getCell("F5").value);
  const courtFee = cellNumber(sheet.getCell("F6").value);
  if (!maleFee || !femaleFee || !courtFee) throw new Error("Thiếu phí ở ô F4, F5 hoặc F6.");

  const columns = ["D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q"];
  const sessionDates = columns.map((col) => {
    const text = cellText(sheet.getCell(`${col}9`).value);
    const match = text.match(/(\d{2})\/(\d{2})/);
    if (!match) throw new Error(`Ô ${col}9 không có ngày dạng dd/mm.`);
    return `${year}-${match[2]}-${match[1]}`;
  });

  const members: LegacyMonth["members"] = [];
  for (let row = 10; row <= 19; row++) {
    const name = cellText(sheet.getCell(`B${row}`).value);
    if (!name) continue;
    const genderText = cellText(sheet.getCell(`C${row}`).value).toLowerCase();
    const gender = genderText === "nữ" || genderText === "nu" ? "nu" : genderText === "nam" ? "nam" : null;
    if (!gender) throw new Error(`Giới tính của "${name}" (ô C${row}) phải là Nam hoặc Nữ.`);
    const attended = columns.map((col, i) => (cellText(sheet.getCell(`${col}${row}`).value).toLowerCase() === "x" ? i : -1)).filter((i) => i >= 0);
    members.push({ name, gender, attended });
  }

  const purchases: LegacyMonth["purchases"] = [];
  for (let row = 25; row <= 30; row++) {
    const quantity = cellNumber(sheet.getCell(`C${row}`).value);
    const unitPrice = cellNumber(sheet.getCell(`D${row}`).value);
    if (!quantity || !unitPrice) continue;
    const dateText = cellText(sheet.getCell(`B${row}`).value);
    const match = dateText.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const date = match ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}` : `${year}-${String(month).padStart(2, "0")}-01`;
    purchases.push({ date, quantity, unitPrice });
  }

  return { year, month, maleFee, femaleFee, courtFee, members, sessionDates, purchases };
}
