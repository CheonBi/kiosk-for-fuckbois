import type { Meeting, SettlementResult } from "@/entities/meeting";
import { Icon } from "@/shared/ui";
import { copySettlement } from "../model/copy-settlement";

export function CopySettlementButton({
  meeting,
  result,
  onNotice,
}: {
  meeting: Meeting;
  result: SettlementResult;
  onNotice: (notice: string) => void;
}) {
  return (
    <button
      className="copy-button"
      onClick={async () => onNotice(await copySettlement(meeting, result))}
      disabled={!result.transfers.length}
    >
      <Icon name="copy" /> 복사
    </button>
  );
}
