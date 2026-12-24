import Link from "next/link";
import { BellOff, BellRing, CalendarClock, CircleCheck } from "lucide-react";

import { DateField, FcForm, FormActions } from "@/components/fc/form";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { SubmitButton } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import { addDays, dayLabel } from "@/lib/dates";
import { formatVND } from "@/lib/money";
import type { PaymentState } from "@/lib/session-money";
import { cn } from "@/lib/utils";
import { setPaymentDue } from "@/server/actions/money";

const LOOK = {
  none: { icon: BellOff, title: "Host chưa yêu cầu thanh toán", box: "bg-card shadow-card", tone: "text-muted-foreground" },
  due: { icon: BellRing, title: "Cần thanh toán", box: "bg-warning-soft", tone: "text-warning" },
  overdue: { icon: BellRing, title: "Quá hạn thanh toán", box: "bg-negative-soft", tone: "text-negative" },
  paid: { icon: CircleCheck, title: "Mọi người đã thanh toán đủ", box: "bg-positive-soft", tone: "text-positive" },
};

type Props = {
  slug: string;
  sessionId: string;
  ym: string;
  due: string | null;
  today: string;
  state: PaymentState;
  /** Hosts get the buttons to ask, move the day or take it back */
  canAsk: boolean;
  /** Where the amounts are on the page, e.g. "#chuyen-tien" */
  amountsHref: string;
};

/** Tells everyone, right under the session's title, whether it is time to pay the host and until when. */
export function PaymentNotice({ slug, sessionId, ym, due, today, state, canAsk, amountsHref }: Props) {
  const { icon: Icon, title, box, tone } = LOOK[state.kind];
  const asked = state.kind === "due" || state.kind === "overdue";
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-3xl px-5 py-4 sm:px-7", box)}>
      <div className="flex min-w-0 items-start gap-3">
        <Icon className={cn("mt-0.5 size-5 shrink-0", tone)} aria-hidden />
        <div className="min-w-0">
          <p className={cn("font-medium", asked && tone)}>{title}</p>
          {asked && due ? (
            <p className="text-sm">
              Hạn {due === today ? "hôm nay" : dayLabel(due)}, còn {state.waiting} người chưa chuyển ({formatVND(state.amount)})
            </p>
          ) : null}
        </div>
      </div>
      {canAsk && state.waiting ? (
        <AskToPay slug={slug} sessionId={sessionId} ym={ym} due={due} today={today} />
      ) : asked ? (
        <Button asChild variant="outline">
          <Link href={amountsHref}>Xem số tiền</Link>
        </Button>
      ) : null}
    </div>
  );
}

function AskToPay({ slug, sessionId, ym, due, today }: Pick<Props, "slug" | "sessionId" | "ym" | "due" | "today">) {
  const action = setPaymentDue.bind(null, slug, sessionId);
  return (
    <PopupDialog
      title={due ? "Đổi hạn thanh toán" : "Yêu cầu thanh toán"}
      icon={<CalendarClock />}
      className="sm:w-[min(94vw,440px)]"
      trigger={<Button variant={due ? "outline" : "default"}>{due ? "Đổi hạn" : "Yêu cầu thanh toán"}</Button>}
    >
      <FcForm action={action} noSubmit closePopup>
        <input type="hidden" name="ym" value={ym} />
        <DateField name="paymentDue" label="Hạn thanh toán" defaultValue={due && due >= today ? due : addDays(today, 3)} />
        <FormActions sticky>
          <SubmitButton>{due ? "Lưu hạn" : "Báo cần thanh toán"}</SubmitButton>
          {due ? (
            <Button type="submit" form="payment-cancel" size="touch" variant="outline">
              Bỏ yêu cầu
            </Button>
          ) : null}
        </FormActions>
      </FcForm>
      {due ? (
        <FcForm id="payment-cancel" action={action} noSubmit closePopup className="mt-4 not-has-[[role=alert]]:hidden">
          <input type="hidden" name="ym" value={ym} />
          <input type="hidden" name="paymentDue" value="" />
        </FcForm>
      ) : null}
    </PopupDialog>
  );
}
