import type { Meeting } from "@/entities/meeting";
import { Icon } from "@/shared/ui";
import type { ExpenseEditor } from "../model/use-expense-editor";
import { ExpenseForm } from "./expense-form";
import { ExpenseList } from "./expense-list";

export function ExpensePanel({ meeting, editor }: { meeting: Meeting; editor: ExpenseEditor }) {
  const { showEditor, toggleEditor, editExpense, deleteExpense } = editor;
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>지출 내역</h2>
          <p>누가 얼마를 냈고, 누가 함께 썼는지 기록하세요.</p>
        </div>
        <button className="outline" disabled={!meeting.members.length} onClick={toggleEditor}>
          <Icon name="plus" /> 지출 추가
        </button>
      </div>

      {showEditor && <ExpenseForm members={meeting.members} editor={editor} />}
      <ExpenseList meeting={meeting} editExpense={editExpense} deleteExpense={deleteExpense} />
    </section>
  );
}
