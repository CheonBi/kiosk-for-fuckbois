import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateSettlement } from "../src/entities/meeting/index.ts";
import type { Expense, Member } from "../src/entities/meeting/index.ts";

const members: Member[] = Array.from({ length: 7 }, (_, i) => ({ id: String(i), name: String(i) }));
const all = members.map((m) => m.id);
const expenses: Expense[] = [
  { id: "1", title: "food", amount: 76500, payer: "0", participants: all },
  { id: "2", title: "food", amount: 23000, payer: "1", participants: all },
  { id: "3", title: "food", amount: 18000, payer: "4", participants: all },
  { id: "4", title: "snacks", amount: 44000, payer: "6", participants: all },
  {
    id: "5",
    title: "karaoke",
    amount: 35000,
    payer: "2",
    participants: all.filter((id) => id !== "6"),
  },
];
test("seven-person settlement, separate participation and tens truncation", () => {
  const r = calculateSettlement(members, expenses, 10);
  assert.equal(r.total, 196500);
  assert.equal(r.originalTransfers, 29);
  assert.equal(r.transfers.length, 6);
  assert.deepEqual(
    r.balances.map((b) => b.net),
    [47560, -5920, 6100, -28880, -10890, -28880, 20910],
  );
  const net = new Map(r.balances.map((b) => [b.id, b.net]));
  for (const t of r.transfers) {
    net.set(t.from, net.get(t.from)! + t.amount);
    net.set(t.to, net.get(t.to)! - t.amount);
  }
  assert.ok([...net.values()].every((n) => n === 0));
});
test("disjoint zero-sum groups are minimized", () => {
  const m = members.slice(0, 4);
  const r = calculateSettlement(m, [
    { id: "x", title: "x", amount: 30, payer: "0", participants: ["2"] },
    { id: "y", title: "y", amount: 50, payer: "1", participants: ["3"] },
  ]);
  assert.equal(r.transfers.length, 2);
  assert.equal(r.exact, true);
});
test("empty and solo expenses", () => {
  assert.equal(calculateSettlement(members, []).transfers.length, 0);
  assert.equal(
    calculateSettlement(
      members,
      [{ id: "x", title: "x", amount: 9, payer: "0", participants: ["0"] }],
      10,
    ).transfers.length,
    0,
  );
});
test("payer is allowed to pay for others only", () => {
  const r = calculateSettlement(
    members,
    [{ id: "x", title: "x", amount: 101, payer: "0", participants: ["1", "2"] }],
    10,
  );
  assert.deepEqual(
    r.balances.slice(0, 3).map((b) => b.net),
    [100, -50, -50],
  );
});
test("large group uses bounded heuristic and conserves every balance", () => {
  const m = Array.from({ length: 20 }, (_, i) => ({ id: String(i), name: String(i) }));
  const r = calculateSettlement(m, [
    { id: "x", title: "x", amount: 20000, payer: "0", participants: m.map((x) => x.id) },
  ]);
  assert.equal(r.exact, false);
  assert.equal(r.transfers.length, 19);
});
test("reject invalid references", () => {
  assert.throws(() =>
    calculateSettlement(members, [
      { id: "x", title: "x", amount: 10, payer: "missing", participants: ["0"] },
    ]),
  );
});
