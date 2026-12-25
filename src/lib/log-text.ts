import { formatVND } from "./money.ts";

const ACTION_LABEL: Record<string, string> = {
  "group.create": "đã tạo nhóm",
  "group.pin": "đã đổi mã",
  "group.hide": "đã ẩn nhóm khỏi trang chủ",
  "group.show": "đã hiện lại nhóm ở trang chủ",
  "month.create": "đã tạo tháng",
  "month.lock": "đã khoá tháng",
  "month.unlock": "đã mở khoá tháng",
  "month.settings": "đã sửa cài đặt tháng",
  "session.create": "đã thêm buổi",
  "session.update": "đã sửa buổi",
  "session.delete": "đã xoá buổi",
  "attendance.save": "đã lưu điểm danh",
  "expense.create": "đã thêm khoản chi",
  "expense.update": "đã sửa khoản chi",
  "expense.delete": "đã xoá khoản chi",
  "fee.confirm": "đã ghi nhận phí",
  "payment.request": "đã yêu cầu thanh toán",
  "payment.cancel": "đã bỏ yêu cầu thanh toán",
  "transfer.mark": "đã đánh dấu chuyển tiền",
  "transfer.unmark": "đã bỏ đánh dấu chuyển tiền",
  "member.add": "đã thêm thành viên",
  "member.update": "đã sửa thành viên",
  "member.bank": "đã lưu tài khoản nhận tiền",
  "qr.upload": "đã lưu mã QR",
  "qr.remove": "đã xoá mã QR",
  "import.legacy": "đã nhập file Excel",
};

/** "attendance.save" → "đã lưu điểm danh"; an unknown code is shown as it is */
export function logActionLabel(action: string): string {
  return ACTION_LABEL[action] ?? action;
}

/** Stored details use ISO dates, raw amounts and QR kinds; turn them into what people read. */
export function logDetail(action: string, detail: string): string {
  let text = detail.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3/$2/$1").replace(/\b(\d{4})-(\d{2})\b/g, (_, y, m) => `${Number(m)}/${y}`);
  if (action.startsWith("expense.") || action.startsWith("transfer.")) text = text.replace(/ · (\d+)$/, (_, amount) => ` · ${formatVND(Number(amount))}`);
  if (action.startsWith("qr.")) text = text.replace(/^host\b/, "QR nhận phí").replace(/^payer\b/, "QR hoàn trả");
  return text;
}
