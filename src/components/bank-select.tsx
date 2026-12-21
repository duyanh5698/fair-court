"use client";

import { SearchSelect, type SearchSelectOption } from "@/components/search-select";
import { BANKS } from "@/lib/banks";

const OPTIONS: SearchSelectOption[] = BANKS.map((bank) => ({
  value: bank.code,
  label: bank.shortName,
  detail: `${bank.code} · ${bank.name}`,
}));

type BankSelectProps = {
  id: string;
  /** Form field name; the bank code is submitted */
  name: string;
  defaultValue?: string | null;
  invalid?: boolean;
};

/** Bank picker with search ("vcb", "vietcom", "ngoai thuong" all find Vietcombank). */
export function BankSelect({ id, name, defaultValue, invalid }: BankSelectProps) {
  return (
    <SearchSelect
      id={id}
      name={name}
      options={OPTIONS}
      defaultValue={defaultValue?.toUpperCase()}
      placeholder="Chọn ngân hàng"
      searchPlaceholder="Tìm: VCB, Techcombank, quân đội…"
      emptyText="Không tìm thấy ngân hàng nào."
      clearLabel="Bỏ chọn ngân hàng"
      renderValue={(option) => (
        <>
          <span className="font-medium">{option.label}</span>
          <span className="text-muted-foreground"> · {option.value}</span>
        </>
      )}
      invalid={invalid}
    />
  );
}
