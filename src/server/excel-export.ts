import "server-only";

import ExcelJS from "exceljs";

import { computeMonth } from "@/lib/ledger";
import { formatVND } from "@/lib/money";
import type { MonthContext } from "@/server/data";

const MONEY = "#,##0";
const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function weekdayCode(iso: string): string {
  return WEEKDAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];
}

function ddmm(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

function colName(index: number): string {
  let n = index;
  let name = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

/**
 * Workbook in the layout of chi-phi-cau-long-thang7-2026.xlsx: attendance with formulas,
 * purchases, summary. Plus "Theo ngày" (per-day ledger) and "Tất toán" sheets.
 */
export async function buildMonthWorkbook(ctx: MonthContext): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.created = new Date();
  const ledger = computeMonth(ctx.ledgerInput);
  const { month, year } = ctx.month;
  const sessions = ctx.sessions.filter((s) => s.status !== "cancelled" || s.attendeeIds.length > 0);
  const members = ctx.members.filter((m) => m.active || ctx.sessions.some((s) => s.attendeeIds.includes(m.id)));

  // ---- Sheet 1: attendance, purchases, summary (same layout as the file) ----
  const sheet = wb.addWorksheet(`Thang ${month}-${year}`);
  sheet.getCell("A1").value = `BẢNG TÍNH CHI PHÍ CẦU LÔNG - THÁNG ${month}/${year}`;
  sheet.getCell("A1").font = { bold: true, size: 14 };
  sheet.getCell("A3").value = "1. THAM SỐ ĐẦU VÀO";
  sheet.getCell("B4").value = "Phí chơi mỗi buổi - Nam (VNĐ)";
  sheet.getCell("F4").value = ctx.month.maleFee;
  sheet.getCell("B5").value = "Phí chơi mỗi buổi - Nữ (VNĐ)";
  sheet.getCell("F5").value = ctx.month.femaleFee;
  sheet.getCell("B6").value = "Phí thuê sân mặc định (VNĐ)";
  sheet.getCell("F6").value = ctx.month.courtFeeDefault;
  for (const c of ["F4", "F5", "F6"]) sheet.getCell(c).numFmt = MONEY;

  const headerRow = 9;
  sheet.getCell(`A${headerRow - 1}`).value = "2. ĐIỂM DANH BUỔI CHƠI (x = có tham gia)";
  sheet.getCell(`A${headerRow}`).value = "STT";
  sheet.getCell(`B${headerRow}`).value = "Họ tên";
  sheet.getCell(`C${headerRow}`).value = "Giới tính";
  const sessionCols = sessions.map((s, i) => ({ session: s, col: colName(4 + i) }));
  sessionCols.forEach(({ session, col }) => {
    sheet.getCell(`${col}${headerRow}`).value = `${weekdayCode(session.playDate)}\n${ddmm(session.playDate)}`;
  });
  const lastSessionCol = colName(3 + sessionCols.length);
  const totalCol = colName(4 + sessionCols.length);
  const feeCol = colName(5 + sessionCols.length);
  sheet.getCell(`${totalCol}${headerRow}`).value = "Tổng buổi";
  sheet.getCell(`${feeCol}${headerRow}`).value = "Phí phải đóng (VNĐ)";

  const firstMemberRow = headerRow + 1;
  members.forEach((m, index) => {
    const r = firstMemberRow + index;
    sheet.getCell(`A${r}`).value = index + 1;
    sheet.getCell(`B${r}`).value = m.name;
    sheet.getCell(`C${r}`).value = m.gender === "nam" ? "Nam" : "Nữ";
    sessionCols.forEach(({ session, col }) => {
      if (session.attendeeIds.includes(m.id)) sheet.getCell(`${col}${r}`).value = "x";
    });
    sheet.getCell(`${totalCol}${r}`).value = {
      formula: `COUNTIF(D${r}:${lastSessionCol}${r},"x")`,
    };
    sheet.getCell(`${feeCol}${r}`).value = {
      formula: `IF(B${r}="","",${totalCol}${r}*IF(C${r}="Nữ",$F$5,$F$4))`,
    };
  });
  const lastMemberRow = firstMemberRow + Math.max(members.length, 1) - 1;
  const countRow = lastMemberRow + 1;
  const totalRow = countRow + 1;
  sheet.getCell(`A${countRow}`).value = "Số người chơi mỗi buổi";
  sessionCols.forEach(({ col }) => {
    sheet.getCell(`${col}${countRow}`).value = { formula: `COUNTIF(${col}${firstMemberRow}:${col}${lastMemberRow},"x")` };
  });
  sheet.getCell(`A${totalRow}`).value = "TỔNG CỘNG";
  sheet.getCell(`${totalCol}${totalRow}`).value = { formula: `SUM(${totalCol}${firstMemberRow}:${totalCol}${lastMemberRow})` };
  sheet.getCell(`${feeCol}${totalRow}`).value = { formula: `SUM(${feeCol}${firstMemberRow}:${feeCol}${lastMemberRow})` };
  sheet.getCell(`${feeCol}${totalRow}`).numFmt = MONEY;

  // Purchases
  const purchaseTitle = totalRow + 2;
  sheet.getCell(`A${purchaseTitle}`).value = "3. MUA CẦU VÀ KHOẢN CHI CẢ THÁNG";
  const purchaseHeader = purchaseTitle + 1;
  ["Ngày mua", "Tên khoản", "Số lượng", "Đơn giá (VNĐ)", "Thành tiền (VNĐ)", "Người chi", "Gắn buổi"].forEach((label, i) => {
    sheet.getCell(purchaseHeader, 2 + i).value = label;
  });
  const payerName = (id: string | null) => (id ? (ctx.memberById.get(id)?.name ?? "") : "(chưa rõ)");
  let p = purchaseHeader + 1;
  for (const e of ctx.expenses) {
    sheet.getCell(`B${p}`).value = new Date(`${e.purchasedOn}T00:00:00Z`);
    sheet.getCell(`B${p}`).numFmt = "dd/mm/yyyy";
    sheet.getCell(`C${p}`).value = e.title;
    sheet.getCell(`D${p}`).value = e.quantity;
    sheet.getCell(`E${p}`).value = e.unitPrice;
    sheet.getCell(`E${p}`).numFmt = MONEY;
    sheet.getCell(`F${p}`).value = { formula: `D${p}*E${p}` };
    sheet.getCell(`F${p}`).numFmt = MONEY;
    sheet.getCell(`G${p}`).value = payerName(e.payerMemberId);
    sheet.getCell(`H${p}`).value = e.sessionId ? (ctx.sessions.find((s) => s.id === e.sessionId)?.playDate ?? "") : "Cả tháng";
    p++;
  }
  const purchaseTotal = p;
  sheet.getCell(`B${purchaseTotal}`).value = "TỔNG";
  sheet.getCell(`D${purchaseTotal}`).value = { formula: `SUM(D${purchaseHeader + 1}:D${Math.max(p - 1, purchaseHeader + 1)})` };
  sheet.getCell(`F${purchaseTotal}`).value = { formula: `SUM(F${purchaseHeader + 1}:F${Math.max(p - 1, purchaseHeader + 1)})` };
  sheet.getCell(`F${purchaseTotal}`).numFmt = MONEY;

  // Summary with formulas (Excel recalculates on open)
  const summaryTitle = purchaseTotal + 2;
  sheet.getCell(`A${summaryTitle}`).value = "4. TỔNG KẾT THÁNG";
  const rows: [string, ExcelJS.CellValue][] = [
    ["Số buổi có mở sân (có người chơi)", { formula: `COUNTIF(D${countRow}:${lastSessionCol}${countRow},">0")` }],
    ["Tổng phí thuê sân (VNĐ)", { formula: `F${summaryTitle + 1}*$F$6` }],
    ["Tổng tiền mua cầu và chi khác (VNĐ)", { formula: `F${purchaseTotal}` }],
    ["Tổng chi trong tháng (VNĐ)", { formula: `F${summaryTitle + 2}+F${summaryTitle + 3}` }],
    ["Tổng tiền thành viên đóng (VNĐ)", { formula: `${feeCol}${totalRow}` }],
    ["Chênh lệch Thu - Chi (VNĐ)", { formula: `F${summaryTitle + 5}-F${summaryTitle + 4}` }],
    ["Kết quả tháng này", { formula: `IF(F${summaryTitle + 6}>=0,"DƯƠNG TIỀN","ÂM TIỀN")` }],
  ];
  rows.forEach(([label, value], i) => {
    sheet.getCell(`B${summaryTitle + 1 + i}`).value = label;
    sheet.getCell(`F${summaryTitle + 1 + i}`).value = value;
    sheet.getCell(`F${summaryTitle + 1 + i}`).numFmt = MONEY;
  });
  sheet.getCell(`A${summaryTitle + 9}`).value =
    "Ghi chú: thay đổi số ở ô vàng (F4:F6) hoặc các ô x, khoản chi; các ô tổng tự tính lại. Tiền đơn vị VNĐ.";

  sheet.getColumn("A").width = 6;
  sheet.getColumn("B").width = 28;
  sheet.getColumn("C").width = 16;
  for (let i = 0; i < sessionCols.length; i++) sheet.getColumn(4 + i).width = 11;
  sheet.getRow(headerRow).height = 32;
  sheet.getRow(headerRow).font = { bold: true };

  // ---- Sheet 2: per-day ledger (values, from the same engine as the web app) ----
  const days = wb.addWorksheet("Theo ngày");
  const dayHeader = ["Ngày", "Thứ", "Số người", "Nam", "Nữ", "Sân", "Cầu phân bổ", "Chi ngày", "Chi/người (chia thực tế)", "Phí cố định (thu)", "Thu − Chi (phí cố định)", "Host"];
  days.addRow(dayHeader).font = { bold: true };
  for (const d of ledger.days) {
    const s = ctx.sessions.find((x) => x.id === d.sessionId)!;
    const perPerson = d.attendeeCount ? Math.round(d.dayCost / d.attendeeCount) : 0;
    const row = days.addRow([
      s.playDate,
      weekdayCode(s.playDate),
      d.attendeeCount,
      d.males,
      d.females,
      d.courtFee,
      d.monthShare,
      d.dayCost,
      perPerson,
      d.feeIncome,
      d.feeIncome - d.dayCost,
      d.hostId ? (ctx.memberById.get(d.hostId)?.name ?? "") : "",
    ]);
    row.getCell(1).numFmt = "dd/mm/yyyy";
    for (let c = 6; c <= 11; c++) row.getCell(c).numFmt = MONEY;
  }
  const dayTotal = days.addRow([
    "TỔNG",
    "",
    { formula: `SUM(C2:C${ledger.days.length + 1})` },
    "",
    "",
    { formula: `SUM(F2:F${ledger.days.length + 1})` },
    { formula: `SUM(G2:G${ledger.days.length + 1})` },
    { formula: `SUM(H2:H${ledger.days.length + 1})` },
    "",
    { formula: `SUM(J2:J${ledger.days.length + 1})` },
    { formula: `SUM(K2:K${ledger.days.length + 1})` },
  ]);
  dayTotal.font = { bold: true };
  for (let c = 6; c <= 11; c++) dayTotal.getCell(c).numFmt = MONEY;
  days.getColumn(1).width = 12;
  days.getColumn(12).width = 20;
  for (let c = 6; c <= 11; c++) days.getColumn(c).width = 18;

  // ---- Sheet 3: settlement ----
  const settle = wb.addWorksheet("Tất toán");
  settle.addRow(["Thành viên", "Phải chịu", "Đã đóng (xác nhận)", "Đã ứng", "Số dư", "Cần trả / nhận"]).font = { bold: true };
  const mRows = ledger.members.slice().sort((a, b) => (ctx.memberById.get(a.memberId)?.name ?? "").localeCompare(ctx.memberById.get(b.memberId)?.name ?? "", "vi"));
  for (const m of mRows) {
    const row = settle.addRow([
      ctx.memberById.get(m.memberId)?.name ?? "(host quỹ)",
      m.owed,
      m.contributed,
      m.advanced,
      m.balance,
      m.due,
    ]);
    for (let c = 2; c <= 6; c++) row.getCell(c).numFmt = MONEY;
  }
  const checkRow = settle.addRow(["Kiểm tra: tổng số dư (phải = 0)", "", "", "", { formula: `SUM(E2:E${mRows.length + 1})` }]);
  checkRow.font = { bold: true };
  checkRow.getCell(5).numFmt = MONEY;
  settle.addRow([]);
  settle.addRow(["Lượt chuyển", "Số tiền"]).font = { bold: true };
  for (const t of ledger.transfers) {
    const row = settle.addRow([
      `${ctx.memberById.get(t.fromId)?.name ?? "?"} → ${ctx.memberById.get(t.toId)?.name ?? "?"}`,
      t.amount,
    ]);
    row.getCell(2).numFmt = MONEY;
  }
  settle.addRow([]);
  settle.addRow(["Tổng thu phí (phí cố định)", formatVND(ledger.totals.totalFee)]);
  settle.addRow(["Tổng chi", formatVND(ledger.totals.totalCost)]);
  settle.getColumn(1).width = 34;
  for (let c = 2; c <= 6; c++) settle.getColumn(c).width = 18;

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
