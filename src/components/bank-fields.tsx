"use client";

import { BankSelect } from "@/components/bank-select";
import { FieldError } from "@/components/form-parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type BankFieldsProps = {
  /** Prefix for element ids, unique on the page */
  idPrefix: string;
  defaults: { bankCode: string | null; bankAccount: string | null; bankHolder: string | null };
  errors?: Record<string, string>;
};

/** Bank, account number and holder: enough for the app to build a VietQR code with the amount filled in. */
export function BankFields({ idPrefix, defaults, errors = {} }: BankFieldsProps) {
  return (
    // Sized by its own box: it sits in narrow cards as well as full-width forms
    <div className="@container">
      <div className="grid gap-4 @xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${idPrefix}-bank`}>Ngân hàng</Label>
          <BankSelect id={`${idPrefix}-bank`} name="bankCode" defaultValue={defaults.bankCode} invalid={!!errors.bankCode} />
          <FieldError id={`${idPrefix}-bank-error`} message={errors.bankCode} />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${idPrefix}-account`}>Số tài khoản</Label>
          <Input
            id={`${idPrefix}-account`}
            name="bankAccount"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={defaults.bankAccount ?? ""}
            aria-invalid={!!errors.bankAccount}
            className="h-11 bg-card text-base tabular"
          />
          <FieldError id={`${idPrefix}-account-error`} message={errors.bankAccount} />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${idPrefix}-holder`}>Chủ tài khoản</Label>
          <Input
            id={`${idPrefix}-holder`}
            name="bankHolder"
            autoComplete="off"
            placeholder="Ví dụ: NGUYEN VAN A"
            defaultValue={defaults.bankHolder ?? ""}
            className="h-11 bg-card text-base uppercase"
          />
        </div>
      </div>
    </div>
  );
}
