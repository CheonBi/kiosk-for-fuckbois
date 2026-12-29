import { emptyMeeting, sampleMeeting } from "@/entities/meeting";
import type { Meeting } from "@/entities/meeting";

export function resetMeeting(meeting: Meeting, loadSample = false) {
  if (
    (meeting.members.length || meeting.expenses.length) &&
    !meeting.demo &&
    !window.confirm("현재 모임을 지우고 새로 시작할까요?")
  )
    return null;
  return loadSample ? sampleMeeting() : emptyMeeting();
}
