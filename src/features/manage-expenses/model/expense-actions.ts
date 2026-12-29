import type { Meeting } from "@/entities/meeting";
import type { ExpenseDraft } from "./expense-draft.ts";

export function saveExpense(
  meeting: Meeting,
  draft: ExpenseDraft,
  id: string,
): { meeting: Meeting } | { error: string } {
  const amount = Number(draft.amount);
  const memberIds = new Set(meeting.members.map((member) => member.id));
  if (
    !draft.title.trim() ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    amount > 1_000_000_000 ||
    !memberIds.has(draft.payer) ||
    !draft.participants.length ||
    draft.participants.some((participant) => !memberIds.has(participant))
  ) {
    return { error: "내역, 결제 금액, 결제자와 비용을 나눌 사람을 모두 확인해 주세요." };
  }
  if (!draft.id && meeting.expenses.length >= 200)
    return { error: "지출은 최대 200건까지 등록할 수 있습니다." };
  const expense = {
    id,
    title: draft.title.trim(),
    amount,
    payer: draft.payer,
    participants: [...new Set(draft.participants)],
  };
  const expenses = draft.id
    ? meeting.expenses.map((item) => (item.id === draft.id ? expense : item))
    : [...meeting.expenses, expense];
  return { meeting: { ...meeting, expenses } };
}
