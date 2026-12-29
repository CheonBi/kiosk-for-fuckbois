import { getMemberName } from "../../../entities/meeting/index.ts";
import type { Meeting, SettlementResult } from "@/entities/meeting";
import { won } from "../../../shared/lib/index.ts";

export function formatSettlement(meeting: Meeting, result: SettlementResult) {
  const nameOf = (id: string) => getMemberName(meeting.members, id);
  return [
    meeting.title + " 정산",
    "총 지출: " + won(result.total),
    "",
    ...result.transfers.map((t) => nameOf(t.from) + " → " + nameOf(t.to) + " " + won(t.amount)),
    "",
    "송금 " +
      result.transfers.length +
      "건 / " +
      (meeting.unit === 1 ? "1원 단위" : meeting.unit + "원 미만 절사"),
  ].join("\n");
}
