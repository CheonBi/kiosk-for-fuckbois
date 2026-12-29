import type { Meeting } from "@/entities/meeting";
import { MemberPanel } from "@/features/manage-members";
import { ExpensePanel, useExpenseEditor } from "@/features/manage-expenses";

export function MeetingEditor({
  meeting,
  update,
  setError,
}: {
  meeting: Meeting;
  update: (next: Meeting) => void;
  setError: (error: string) => void;
}) {
  const editor = useExpenseEditor({ meeting, update, setError });
  return (
    <>
      <MemberPanel
        meeting={meeting}
        update={update}
        setError={setError}
        onMemberAdded={editor.onMemberAdded}
        onMemberRemoved={editor.onMemberRemoved}
      />
      <ExpensePanel meeting={meeting} editor={editor} />
    </>
  );
}
