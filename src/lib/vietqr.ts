/**
 * Builds a VietQR image link (img.vietqr.io). Banking apps in Vietnam scan it
 * with amount and description pre-filled. bankCode is the short bank id, e.g. "VCB", "MB", "TCB".
 */
export function vietQrUrl(options: {
  bankCode: string;
  account: string;
  amount: number;
  description: string;
  holder?: string | null;
}): string {
  const params = new URLSearchParams({
    amount: String(options.amount),
    addInfo: options.description.slice(0, 50),
  });
  if (options.holder) params.set("accountName", options.holder);
  const bank = encodeURIComponent(options.bankCode);
  const account = encodeURIComponent(options.account);
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?${params.toString()}`;
}
