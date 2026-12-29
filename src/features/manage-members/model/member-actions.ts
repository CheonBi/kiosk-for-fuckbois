import type { Meeting, Member } from "@/entities/meeting";

type Change = { meeting: Meeting } | { error: string };

export function addMember(meeting: Meeting, member: Member): Change {
  const name = member.name.trim();
  if (!name) return { error: "이름을 입력해 주세요." };
  if (meeting.members.some((m) => m.name === name)) return { error: "이미 있는 이름입니다." };
  if (meeting.members.length >= 50) return { error: "최대 50명까지 참여할 수 있습니다." };
  return { meeting: { ...meeting, members: [...meeting.members, { ...member, name }] } };
}

export function renameMember(meeting: Meeting, id: string, input: string): Change {
  const name = input.trim();
  if (!name || meeting.members.some((m) => m.id !== id && m.name === name)) {
    return { error: "비어 있거나 중복된 이름은 사용할 수 없습니다." };
  }
  return {
    meeting: {
      ...meeting,
      members: meeting.members.map((m) => (m.id === id ? { ...m, name } : m)),
    },
  };
}

export function removeMember(meeting: Meeting, id: string): Change {
  if (meeting.expenses.some((e) => e.payer === id || e.participants.includes(id))) {
    return { error: "이 사람이 포함된 지출 내역을 먼저 수정하거나 삭제해 주세요." };
  }
  return { meeting: { ...meeting, members: meeting.members.filter((m) => m.id !== id) } };
}
