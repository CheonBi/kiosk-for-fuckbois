import type { Meeting, Rounding } from "@/entities/meeting";
import { won } from "@/shared/lib";
const ROUNDING_UNITS: Rounding[] = [1, 10, 100, 1000];

export function RoundingPanel({
  meeting,
  roundingLoss,
  update,
}: {
  meeting: Meeting;
  roundingLoss: number;
  update: (next: Meeting) => void;
}) {
  return (
    <section className="panel rounding-panel">
      <div className="panel-heading">
        <div>
          <h2>정산 설정</h2>
          <p>나눠 떨어지지 않는 금액을 처리합니다.</p>
        </div>
      </div>
      <div className="round-options">
        {ROUNDING_UNITS.map((u) => (
          <button
            key={u}
            className={meeting.unit === u ? "selected" : ""}
            onClick={() => update({ ...meeting, unit: u })}
            aria-pressed={meeting.unit === u}
          >
            {u.toLocaleString()}원
          </button>
        ))}
      </div>
      <p className="round-hint">
        {meeting.unit === 1 ? "1원 미만은" : meeting.unit + "원 미만은"} 버리고, 남은 금액은 각
        결제자가 부담합니다.
        {roundingLoss > 0 && (
          <>
            {" "}
            이번 모임의 차액은 <strong>{won(roundingLoss)}</strong>입니다.
          </>
        )}
      </p>
    </section>
  );
}
