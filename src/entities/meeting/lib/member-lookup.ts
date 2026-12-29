import type { Member } from "../model/types.ts";
export function getMemberName(members: Member[], id: string) {
  return members.find((member) => member.id === id)?.name ?? "이름 없음";
}
export function getMemberIndex(members: Member[], id: string) {
  return members.findIndex((member) => member.id === id);
}
