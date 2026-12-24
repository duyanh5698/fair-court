import Link from "next/link";
import { ArrowRight, BellOff, BellRing, CircleCheck } from "lucide-react";

import { DateField, FcForm, FormActions } from "@/components/fc/form";
import { Notice } from "@/components/fc/notice";
import { PopupDialog } from "@/components/fc/popup-dialog";
import { SubmitButton } from "@/components/form-parts";
import { Button } from "@/components/ui/button";
import { addDays, dayLabel } from "@/lib/dates";
import { formatVND } from "@/lib/money";
import type { PaymentState } from "@/lib/session-money";
import { setPaymentDue } from "@/server/actions/money";

const LOOK = {
  none: { icon: BellOff, title: "Host chưa yêu cầu thanh toán", tone: "neutral" },
  due: { icon: BellRing, title: "Cần thanh toán", tone: "warning" },
  overdue: { icon: BellRing, title: "Quá hạn thanh toán", tone: "negative" },
  paid: { icon: CircleCheck, title: "Mọi người đã thanh toán đủ", tone: "positive" },
} as const;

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
  const { icon, title, tone } = LOOK[state.kind];
  const asked = state.kind === "due" || state.kind === "overdue";
  return (
    <Notice
      tone={tone}
      icon={icon}
      title={title}
      action={
        canAsk && state.waiting ? (
          <AskToPay slug={slug} sessionId={sessionId} ym={ym} due={due} today={today} />
        ) : asked ? (
          <Button asChild variant="outline" size="sm">
            <Link href={amountsHref}>
              Xem số tiền
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        ) : null
      }
    >
      {asked && due ? (
        <p className="font-semibold">
          Hạn {due === today ? "hôm nay" : dayLabel(due)}, còn {state.waiting} người chưa chuyển ({formatVND(state.amount)})
        </p>
      ) : null}
    </Notice>
  );
}

function AskToPay({ slug, sessionId, ym, due, today }: Pick<Props, "slug" | "sessionId" | "ym" | "due" | "today">) {
  const action = setPaymentDue.bind(null, slug, sessionId);
  return (
    <PopupDialog
      title={due ? "Đổi hạn thanh toán" : "Yêu cầu thanh toán"}
      className="sm:w-[min(94vw,560px)]"
      trigger={<Button size="sm" variant={due ? "outline" : "default"}>{due ? "Đổi hạn" : "Yêu cầu thanh toán"}</Button>}
    >
      <FcForm action={action} noSubmit closePopup>
        <input type="hidden" name="ym" value={ym} />
        <DateField name="paymentDue" label="Hạn thanh toán" defaultValue={due && due >= today ? due : addDays(today, 3)} />
        <FormActions
          sticky
          aside={
            due ? (
              <Button type="submit" form="payment-cancel" size="touch" variant="outline">
                Bỏ yêu cầu
              </Button>
            ) : null
          }
        >
          <SubmitButton>{due ? "Lưu hạn" : "Báo cần thanh toán"}</SubmitButton>
        </FormActions>
      </FcForm>
      {due ? (
        <FcForm id="payment-cancel" action={action} noSubmit closePopup className="mt-9 not-has-[[role=alert]]:hidden">
          <input type="hidden" name="ym" value={ym} />
          <input type="hidden" name="paymentDue" value="" />
        </FcForm>
      ) : null}
    </PopupDialog>
  );
}
