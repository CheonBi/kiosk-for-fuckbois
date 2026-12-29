import type { Member } from "@/entities/meeting";

export type ExpenseDraft = {
  id?: string;
  title: string;
  amount: string;
  payer: string;
  participants: string[];
};

export const newDraft = (members: Member[]): ExpenseDraft => ({
  title: "",
  amount: "",
  payer: members[0]?.id ?? "",
  participants: members.map((m) => m.id),
});

export function addDraftMember(draft: ExpenseDraft, member: Member): ExpenseDraft {
  return {
    ...draft,
    payer: draft.payer || member.id,
    participants: [...draft.participants, member.id],
  };
}

export function removeDraftMember(
  draft: ExpenseDraft,
  id: string,
  remaining: Member[],
): ExpenseDraft {
  return {
    ...draft,
    payer: draft.payer === id ? (remaining[0]?.id ?? "") : draft.payer,
    participants: draft.participants.filter((participant) => participant !== id),
  };
}
