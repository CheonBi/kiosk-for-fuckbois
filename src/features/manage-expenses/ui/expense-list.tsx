import { getExpenseShare, getMemberName } from "@/entities/meeting";
import type { Meeting, Expense } from "@/entities/meeting";
import { Icon } from "@/shared/ui";
import { won } from "@/shared/lib";

export function ExpenseList({
  meeting,
  editExpense,
  deleteExpense,
}: {
  meeting: Meeting;
  editExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
}) {
  const nameOf = (id: string) => getMemberName(meeting.members, id);
  return (
    <div className="expense-list">
      {meeting.expenses.length ? (
        meeting.expenses.map((e) => (
          <div className="expense" key={e.id}>
            <span className="receipt-icon">
              <Icon name="receipt" />
            </span>
            <div className="expense-detail">
              <strong>{e.title}</strong>
              <span>
                {nameOf(e.payer)} 결제 · {e.participants.length}명 나눔
              </span>
              <span className="participant-names">{e.participants.map(nameOf).join(", ")}</span>
            </div>
            <div className="expense-right">
              <strong>{won(e.amount)}</strong>
              <span>1인 {won(getExpenseShare(e.amount, e.participants.length, meeting.unit))}</span>
              <div className="expense-actions">
                <button
                  className="icon-btn"
                  aria-label={e.title + " 수정"}
                  onClick={() => editExpense(e)}
                >
                  <Icon name="edit" />
                </button>
                <button
                  className="icon-btn"
                  aria-label={e.title + " 삭제"}
                  onClick={() => deleteExpense(e.id)}
                >
                  <Icon name="close" />
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="empty">
          <Icon name="receipt" />
          <strong>아직 지출 내역이 없어요</strong>
          <span>
            {meeting.members.length
              ? "지출 추가 버튼으로 첫 결제를 기록하세요."
              : "먼저 참여자를 추가해 주세요."}
          </span>
        </div>
      )}
    </div>
  );
}
