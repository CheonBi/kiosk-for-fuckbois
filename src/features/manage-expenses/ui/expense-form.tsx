import type { Member } from "@/entities/meeting";
import type { ExpenseEditor } from "../model/use-expense-editor";

export function ExpenseForm({ members, editor }: { members: Member[]; editor: ExpenseEditor }) {
  const { draft, setDraft, saveExpense, cancelEditor } = editor;
  return (
    <form className="expense-form" onSubmit={saveExpense}>
      <h3>{draft.id ? "지출 수정" : "새 지출"}</h3>
      <label>
        내역
        <input
          value={draft.title}
          maxLength={60}
          placeholder="예: 저녁 식사"
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          required
        />
      </label>
      <div className="form-grid">
        <label>
          금액 (원)
          <input
            type="number"
            min="1"
            max="1000000000"
            step="1"
            inputMode="numeric"
            placeholder="0"
            value={draft.amount}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
            required
          />
        </label>
        <label>
          결제자
          <select
            value={draft.payer}
            onChange={(e) => setDraft({ ...draft, payer: e.target.value })}
            required
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="split-label">
        <span>비용을 나눌 사람 ({draft.participants.length}명)</span>
        <button
          className="text-button"
          type="button"
          onClick={() =>
            setDraft({
              ...draft,
              participants:
                draft.participants.length === members.length ? [] : members.map((m) => m.id),
            })
          }
        >
          {draft.participants.length === members.length ? "전체 해제" : "전체 선택"}
        </button>
      </div>
      <div className="participant-list">
        {members.map((m) => (
          <label
            className={"participant " + (draft.participants.includes(m.id) ? "checked" : "")}
            key={m.id}
          >
            <input
              type="checkbox"
              checked={draft.participants.includes(m.id)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  participants: e.target.checked
                    ? [...draft.participants, m.id]
                    : draft.participants.filter((id) => id !== m.id),
                })
              }
            />
            {m.name}
          </label>
        ))}
      </div>
      <div className="form-actions">
        <button className="ghost" type="button" onClick={cancelEditor}>
          취소
        </button>
        <button className="primary" type="submit">
          저장
        </button>
      </div>
    </form>
  );
}
