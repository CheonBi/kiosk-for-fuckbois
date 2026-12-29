import { test } from "node:test";
import assert from "node:assert/strict";
import { createMeetingStore, emptyMeeting, sampleMeeting } from "../src/entities/meeting/index.ts";

function memoryStorage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };
}

test("server and client snapshots are stable and browser data survives a reload", () => {
  const storage = memoryStorage();
  const store = createMeetingStore(() => storage);
  assert.equal(store.getServerSnapshot(), store.getServerSnapshot());
  assert.equal(store.getServerSnapshot().ready, false);
  assert.equal(store.getSnapshot(), store.getSnapshot());
  assert.equal(store.getSnapshot().ready, true);

  const meeting = { ...sampleMeeting(), title: "테스트 모임", demo: false };
  store.save(meeting, ["completed-transfer"]);
  const reloaded = createMeetingStore(() => storage).getSnapshot();
  assert.deepEqual(reloaded.meeting, meeting);
  assert.deepEqual(reloaded.done, ["completed-transfer"]);
  assert.equal(reloaded.storageOk, true);
});

test("subscribers are notified only while subscribed", () => {
  const store = createMeetingStore(memoryStorage);
  let updates = 0;
  const unsubscribe = store.subscribe(() => updates++);
  store.save(emptyMeeting(), []);
  unsubscribe();
  store.save(sampleMeeting(), []);
  assert.equal(updates, 1);
});

test("malformed storage falls back to a sample and reports the loading error", () => {
  const storage = memoryStorage();
  storage.setItem("dutch-settlement-v1", "invalid json");
  const snapshot = createMeetingStore(() => storage).getSnapshot();
  assert.equal(snapshot.meeting.demo, true);
  assert.ok(snapshot.loadNotice);
});

test("a failed write keeps the updated data in memory and reports the failure", () => {
  const store = createMeetingStore(() => ({
    getItem: () => null,
    setItem: () => {
      throw new Error("storage is full");
    },
  }));
  const meeting = emptyMeeting();
  store.save(meeting, []);
  assert.equal(store.getSnapshot().meeting, meeting);
  assert.equal(store.getSnapshot().storageOk, false);
});
