import { EXACT_LIMIT, transferKey } from "@/entities/meeting";
import type { Meeting, SettlementResult } from "@/entities/meeting";
import { CopySettlementButton } from "@/features/share-settlement";
import { Icon } from "@/shared/ui";
import { TransferRow } from "./transfer-row";

export function SettlementResultPanel({
  meeting,
  result,
  done,
  onNotice,
  onDoneChange,
}: {
  meeting: Meeting;
  result: SettlementResult;
  done: string[];
  onNotice: (notice: string) => void;
  onDoneChange: (done: string[]) => void;
}) {
  const completed = result.transfers.filter((t) => done.includes(transferKey(t))).length;
  return (
    <section className="result-panel">
      <div className="result-heading">
        <div>
          <div className="result-kicker">
            <span className="green-dot" /> {result.exact ? "최소 송금 횟수" : "송금 횟수 절감"}
          </div>
          <h2>정산 결과</h2>
        </div>
        <CopySettlementButton meeting={meeting} result={result} onNotice={onNotice} />
      </div>
      <div className="result-metric">
        <strong>
          {result.transfers.length}
          <small>건</small>
        </strong>
        <span>
          {result.originalTransfers > result.transfers.length
            ? result.originalTransfers +
              "건의 개별 정산을 " +
              result.transfers.length +
              "건으로 줄였어요."
            : "서로 보내고 받을 돈을 상계했어요."}
        </span>
      </div>
      {!result.exact && (
        <p className="algorithm-note">
          차액이 있는 인원이 {EXACT_LIMIT}명을 초과해 빠른 근사 알고리즘을 적용합니다.
        </p>
      )}
      {result.transfers.length ? (
        <>
          <div className="progress-label">
            <span>송금 완료</span>
            <span>
              {completed}/{result.transfers.length}
            </span>
          </div>
          <div className="progress-track">
            <div style={{ width: `${(completed / result.transfers.length) * 100}%` }} />
          </div>
          <div className="transfer-list">
            {result.transfers.map((transfer) => (
              <TransferRow
                key={transferKey(transfer)}
                meeting={meeting}
                transfer={transfer}
                done={done}
                onDoneChange={onDoneChange}
              />
            ))}
          </div>
          {completed === result.transfers.length && (
            <div className="finish">
              <Icon name="check" /> 모든 송금이 완료됐어요.
            </div>
          )}
        </>
      ) : (
        <div className="result-empty">
          <Icon name="check" />
          <strong>
            {meeting.expenses.length ? "송금할 금액이 없어요" : "결제 내역을 입력하세요"}
          </strong>
          <span>
            {meeting.expenses.length
              ? "모든 사람의 차액이 0원입니다."
              : "송금 결과가 자동으로 계산됩니다."}
          </span>
        </div>
      )}
      <p className="result-foot">송금은 직접 진행해 주세요. 완료 체크는 이 기기에만 저장됩니다.</p>
    </section>
  );
}
