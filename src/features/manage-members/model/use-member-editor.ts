import { useState } from "react";
import type { FormEvent } from "react";
import type { Meeting, Member } from "@/entities/meeting";
import { uuid } from "@/shared/lib";
import { addMember, renameMember, removeMember } from "./member-actions";

type Options = {
  meeting: Meeting;
  update: (next: Meeting) => void;
  setError: (message: string) => void;
  onMemberAdded: (member: Member) => void;
  onMemberRemoved: (id: string, members: Member[]) => void;
};

export function useMemberEditor({
  meeting,
  update,
  setError,
  onMemberAdded,
  onMemberRemoved,
}: Options) {
  const [memberName, setMemberName] = useState("");
  const [memberEdit, setMemberEdit] = useState<string | null>(null);
  const [rename, setRename] = useState("");

  function submitMember(event: FormEvent) {
    event.preventDefault();
    const name = memberName.trim();
    if (!name) return;
    const member = { id: uuid(), name };
    const change = addMember(meeting, member);
    if ("error" in change) return setError(change.error);
    update(change.meeting);
    onMemberAdded(member);
    setMemberName("");
  }

  function saveName(id: string) {
    const change = renameMember(meeting, id, rename);
    if ("error" in change) return setError(change.error);
    update(change.meeting);
    setMemberEdit(null);
  }

  function deleteMember(id: string) {
    const change = removeMember(meeting, id);
    if ("error" in change) return setError(change.error);
    update(change.meeting);
    setMemberEdit(null);
    onMemberRemoved(id, change.meeting.members);
  }

  return {
    memberName,
    setMemberName,
    memberEdit,
    setMemberEdit,
    rename,
    setRename,
    addMember: submitMember,
    saveName,
    removeMember: deleteMember,
  };
}
