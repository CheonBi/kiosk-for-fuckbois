import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateSettlement,
  emptyMeeting,
  sampleMeeting,
  transferKey,
} from "../src/entities/meeting/index.ts";
import {
  addMember,
  renameMember,
  removeMember,
} from "../src/features/manage-members/model/member-actions.ts";
import { saveExpense } from "../src/features/manage-expenses/model/expense-actions.ts";
import {
  addDraftMember,
  newDraft,
  removeDraftMember,
} from "../src/features/manage-expenses/model/expense-draft.ts";
import { formatSettlement } from "../src/features/share-settlement/model/format-settlement.ts";
import { toggleTransfer } from "../src/features/complete-transfer/model/toggle-transfer.ts";

test("member changes validate duplicate names and referenced expenses", () => {
  const meeting = sampleMeeting();
  assert.ok("error" in addMember(meeting, { id: "new", name: "가람" }));
  assert.ok("error" in renameMember(meeting, "a", "나래"));
  assert.ok("error" in removeMember(meeting, "a"));
  const added = addMember(meeting, { id: "new", name: " 새 사람 " });
  assert.ok("meeting" in added);
  assert.equal(added.meeting.members.at(-1)?.name, "새 사람");
  const renamed = renameMember(added.meeting, "new", "친구");
  assert.ok("meeting" in renamed);
  const removed = removeMember(renamed.meeting, "new");
  assert.ok("meeting" in removed);
  assert.deepEqual(removed.meeting, meeting);
});

test("member changes keep an open expense draft consistent", () => {
  const a = { id: "a", name: "A" };
  const b = { id: "b", name: "B" };
  const draft = addDraftMember(newDraft([a]), b);
  assert.deepEqual(draft.participants, ["a", "b"]);
  const removed = removeDraftMember(draft, "a", [b]);
  assert.equal(removed.payer, "b");
  assert.deepEqual(removed.participants, ["b"]);
});

test("expense validation rejects invalid amounts and unknown participants", () => {
  const meeting = sampleMeeting();
  const draft = { ...newDraft(meeting.members), title: "간식", amount: "10000" };
  assert.ok("error" in saveExpense(meeting, { ...draft, amount: "1.5" }, "new"));
  assert.ok("error" in saveExpense(meeting, { ...draft, participants: ["missing"] }, "new"));
  assert.ok("error" in saveExpense(meeting, { ...draft, participants: [] }, "new"));
  const added = saveExpense(meeting, draft, "new");
  assert.ok("meeting" in added);
  assert.equal(added.meeting.expenses.at(-1)?.amount, 10000);
  const edited = saveExpense(added.meeting, { ...draft, id: "new", amount: "20000" }, "new");
  assert.ok("meeting" in edited);
  assert.equal(edited.meeting.expenses.length, added.meeting.expenses.length);
  assert.equal(edited.meeting.expenses.at(-1)?.amount, 20000);
});

test("share output reflects settlement and transfer completion is idempotent", () => {
  const meeting = sampleMeeting();
  const result = calculateSettlement(meeting.members, meeting.expenses, meeting.unit);
  const text = formatSettlement(meeting, result);
  assert.ok(text.startsWith(meeting.title + " 정산\n총 지출: 128,500원"));
  assert.ok(text.endsWith("10원 미만 절사"));
  const transfer = result.transfers[0];
  const done = toggleTransfer([], transfer, true);
  assert.deepEqual(done, [transferKey(transfer)]);
  assert.deepEqual(toggleTransfer(done, transfer, true), done);
  assert.deepEqual(toggleTransfer(done, transfer, false), []);
});

test("empty meeting has no settlement transfers", () => {
  const meeting = emptyMeeting();
  assert.deepEqual(
    calculateSettlement(meeting.members, meeting.expenses, meeting.unit).transfers,
    [],
  );
});
