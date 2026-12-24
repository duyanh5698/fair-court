/** Shows a member's QR (image or bank account) only when the caller has already checked permission. */
export function QrTile({
  slug,
  memberId,
  kind,
  title,
  version,
  hasImage,
  bank,
  amount,
  description,
}: {
  slug: string;
  memberId: string;
  kind: "host" | "payer";
  title: string;
  version: number;
  hasImage: boolean;
  bank?: { code: string; account: string; holder: string | null } | null;
  amount?: number;
  description?: string;
}) {
  const src = hasImage ? `/g/${slug}/qr/${memberId}/${kind}?v=${version}` : null;
  const vietqr =
    !hasImage && bank
      ? `https://img.vietqr.io/image/${encodeURIComponent(bank.code)}-${encodeURIComponent(bank.account)}-compact2.png?${new URLSearchParams({
          ...(amount ? { amount: String(amount) } : {}),
          ...(description ? { addInfo: description.slice(0, 50) } : {}),
          ...(bank.holder ? { accountName: bank.holder } : {}),
        }).toString()}`
      : null;
  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border bg-brand-soft/50 p-4">
      <p className="text-sm font-bold">{title}</p>
      {src || vietqr ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src ?? vietqr!} alt={`Mã QR: ${title}`} className="mx-auto w-full max-w-[220px] rounded-xl bg-white p-1.5 shadow-card" />
      ) : (
        <p className="text-sm text-muted-foreground">Chưa có mã QR.</p>
      )}
      {bank && !hasImage ? (
        <p className="text-center text-sm leading-snug">
          <span className="text-muted-foreground">{bank.code}</span> <span className="font-bold tabular select-all">{bank.account}</span>
          {bank.holder ? <span className="block text-muted-foreground wrap-anywhere">{bank.holder}</span> : null}
        </p>
      ) : null}
    </div>
  );
}
