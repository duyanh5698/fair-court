export type MemberDetails = {
  name: string;
  gender: string;
  active: boolean;
  bankCode: string | null;
  bankAccount: string | null;
  bankHolder: string | null;
};

/** Which parts of a member's form differ from what is saved. Only those are sent, so the log says what really changed. */
export function memberChanges(saved: MemberDetails, field: (name: string) => string): { info: boolean; bank: boolean } {
  return {
    info: field("name") !== saved.name || field("gender") !== saved.gender || field("active") !== (saved.active ? "1" : "0"),
    bank:
      field("bankCode") !== (saved.bankCode ?? "") ||
      field("bankAccount").replace(/\s+/g, "") !== (saved.bankAccount ?? "") ||
      field("bankHolder") !== (saved.bankHolder ?? ""),
  };
}
