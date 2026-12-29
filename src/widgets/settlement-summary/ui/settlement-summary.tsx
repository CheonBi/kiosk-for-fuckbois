import type { Meeting, SettlementResult } from "@/entities/meeting";
import { Icon } from "@/shared/ui";
import { won } from "@/shared/lib";

export function SettlementSummary({
  meeting,
  result,
}: {
  meeting: Meeting;
  result: SettlementResult;
}) {
  return (
    <div className="summary">
      <div className="metric">
        <span className="metric-icon">
          <Icon name="wallet" />
        </span>
        <span className="metric-label">총 지출</span>
        <strong>{won(result.total)}</strong>
        <span className="muted">{meeting.expenses.length}건의 결제</span>
      </div>
      <div className="metric">
        <span className="metric-icon">
          <Icon name="users" />
        </span>
        <span className="metric-label">참여 인원</span>
        <strong>
          {meeting.members.length}
          <small>명</small>
        </strong>
        <span className="muted">함께 정산할 사람</span>
      </div>
      <div className="metric emphasis">
        <span className="metric-icon">
          <Icon name="check" />
        </span>
        <span className="metric-label">최종 송금 횟수</span>
        <strong>
          {result.transfers.length}
          <small>건</small>
        </strong>
        <span className="muted">
          {result.originalTransfers}건에서{" "}
          {Math.max(0, result.originalTransfers - result.transfers.length)}건 감소
        </span>
      </div>
    </div>
  );
}
