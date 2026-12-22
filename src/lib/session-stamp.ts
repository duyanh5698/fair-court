type Editable = {
  courtFee: number;
  splitMode: string;
  maleFee: number;
  femaleFee: number;
  status: string;
  hostMemberId: string | null;
  courtName: string | null;
  timeLabel: string | null;
};

/** The editable part of a session as text: the edit form sends back the one it was opened with. */
export function sessionStamp(s: Editable): string {
  return JSON.stringify([s.courtFee, s.splitMode, s.maleFee, s.femaleFee, s.status, s.hostMemberId, s.courtName, s.timeLabel]);
}
