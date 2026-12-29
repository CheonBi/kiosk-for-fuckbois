import { useMemo, useState, useSyncExternalStore } from "react";
import { calculateSettlement, meetingStore } from "@/entities/meeting";
import type { Meeting } from "@/entities/meeting";
import { resetMeeting } from "@/features/manage-meeting";

export function useSettlementPage() {
  const { meeting, done, ready, storageOk, loadNotice } = useSyncExternalStore(
    meetingStore.subscribe,
    meetingStore.getSnapshot,
    meetingStore.getServerSnapshot,
  );
  const [noticeOverride, setNotice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [editorKey, setEditorKey] = useState(0);
  const result = useMemo(
    () => calculateSettlement(meeting.members, meeting.expenses, meeting.unit),
    [meeting.members, meeting.expenses, meeting.unit],
  );

  function update(next: Meeting) {
    meetingStore.save({ ...next, demo: false }, []);
    setNotice("");
    setError("");
  }
  function reset(loadSample = false) {
    const next = resetMeeting(meeting, loadSample);
    if (!next) return;
    meetingStore.save(next, []);
    setEditorKey((key) => key + 1);
    setError("");
    setNotice("");
  }
  function rename(title: string) {
    meetingStore.save({ ...meeting, title, demo: false }, done);
  }
  function setDone(next: string[]) {
    meetingStore.save(meeting, next);
  }

  return {
    meeting,
    done,
    ready,
    storageOk,
    notice: noticeOverride ?? loadNotice,
    setNotice,
    error,
    setError,
    editorKey,
    result,
    update,
    reset,
    rename,
    setDone,
  };
}
