import type { Meeting, SettlementResult } from "@/entities/meeting";
import { formatSettlement } from "./format-settlement";

export async function copySettlement(meeting: Meeting, result: SettlementResult) {
  try {
    await navigator.clipboard.writeText(formatSettlement(meeting, result));
    return "정산 결과를 복사했어요.";
  } catch {
    return "복사할 수 없어요. 아래 결과를 선택해 복사해 주세요.";
  }
}
