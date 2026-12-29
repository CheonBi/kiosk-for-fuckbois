import { useState } from "react";
import type { FormEvent } from "react";
import type { Meeting, Member, Expense } from "@/entities/meeting";
import { uuid } from "@/shared/lib";
import { addDraftMember, newDraft, removeDraftMember } from "./expense-draft";
import { saveExpense } from "./expense-actions";

type Options = {
  meeting: Meeting;
  update: (next: Meeting) => void;
  setError: (message: string) => void;
};

export function useExpenseEditor({ meeting, update, setError }: Options) {
  const [draft, setDraft] = useState(() => newDraft(meeting.members));
  const [showEditor, setShowEditor] = useState(false);

  function toggleEditor() {
    setDraft(newDraft(meeting.members));
    setShowEditor((open) => !open);
    setError("");
  }

  function cancelEditor() {
    setDraft(newDraft(meeting.members));
    setShowEditor(false);
    setError("");
  }

  function submitExpense(event: FormEvent) {
    event.preventDefault();
    const change = saveExpense(meeting, draft, draft.id ?? uuid());
    if ("error" in change) return setError(change.error);
    update(change.meeting);
    setDraft(newDraft(meeting.members));
    setShowEditor(false);
  }

  function editExpense(expense: Expense) {
    setDraft({ ...expense, amount: String(expense.amount) });
    setShowEditor(true);
    setError("");
  }

  function deleteExpense(id: string) {
    if (!window.confirm("이 지출 내역을 삭제할까요?")) return;
    update({ ...meeting, expenses: meeting.expenses.filter((e) => e.id !== id) });
    if (draft.id === id) cancelEditor();
  }

  function onMemberAdded(member: Member) {
    setDraft((current) => addDraftMember(current, member));
  }

  function onMemberRemoved(id: string, members: Member[]) {
    setDraft((current) => removeDraftMember(current, id, members));
  }

  return {
    draft,
    setDraft,
    showEditor,
    toggleEditor,
    cancelEditor,
    saveExpense: submitExpense,
    editExpense,
    deleteExpense,
    onMemberAdded,
    onMemberRemoved,
  };
}
export type ExpenseEditor = ReturnType<typeof useExpenseEditor>;
