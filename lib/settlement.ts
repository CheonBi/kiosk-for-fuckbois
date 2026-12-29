export type Member = { id: string; name: string };
export type Expense = {
  id: string;
  title: string;
  amount: number;
  payer: string;
  participants: string[];
};
export type Rounding = 1 | 10 | 100 | 1000;
export type Balance = { id: string; paid: number; owed: number; net: number };
export type Transfer = { from: string; to: string; amount: number };
export const EXACT_LIMIT = 16;

export function calculateSettlement(members: Member[], expenses: Expense[], unit: Rounding = 1) {
  if (![1, 10, 100, 1000].includes(unit)) throw new Error("잘못된 절사 단위입니다.");
  const map = new Map<string, Balance>(
    members.map((m) => [m.id, { id: m.id, paid: 0, owed: 0, net: 0 }]),
  );
  if (map.size !== members.length) throw new Error("참여자 ID가 중복되었습니다.");
  let total = 0,
    originalTransfers = 0,
    roundingLoss = 0;
  for (const e of expenses) {
    const payer = map.get(e.payer);
    const participants = [...new Set(e.participants)];
    if (
      !payer ||
      !participants.length ||
      participants.some((id) => !map.has(id)) ||
      !Number.isSafeInteger(e.amount) ||
      e.amount <= 0
    ) {
      throw new Error("결제 금액, 결제자와 참여자를 확인해 주세요.");
    }
    total += e.amount;
    if (!Number.isSafeInteger(total)) throw new Error("총 금액이 너무 큽니다.");
    payer.paid += e.amount;
    const share = Math.floor(e.amount / participants.length / unit) * unit;
    const remainder = e.amount - share * participants.length;
    for (const id of participants) {
      map.get(id)!.owed += share;
      if (id !== e.payer && share > 0) originalTransfers++;
    }
    payer.owed += remainder;
    roundingLoss += remainder;
  }
  const balances = Array.from(map.values()).map((b) => ({ ...b, net: b.paid - b.owed }));
  const active = balances.filter((b) => b.net !== 0);
  const exact = active.length <= EXACT_LIMIT;
  const groups = exact ? optimalGroups(active) : [active];
  const transfers = groups.flatMap(settleGroup);
  return { total, balances, transfers, originalTransfers, roundingLoss, exact };
}

// Maximize the number of disjoint zero-sum groups. Each group of k accounts
// needs at least k-1 edges unless it can be partitioned further.
// DP over subset ordering: every zero-sum prefix ends another independent group.
function optimalGroups(items: Balance[]): Balance[][] {
  const n = items.length;
  if (!n) return [];
  const count = 1 << n;
  const sums = new Float64Array(count);
  const dp = new Int8Array(count);
  const prev = new Uint8Array(count);
  for (let mask = 1; mask < count; mask++) {
    const low = mask & -mask;
    sums[mask] = sums[mask ^ low] + items[31 - Math.clz32(low)].net;
    let best = -1;
    for (let rest = mask; rest; rest &= rest - 1) {
      const bit = rest & -rest;
      const score = dp[mask ^ bit] + (sums[mask] === 0 ? 1 : 0);
      if (score > best) {
        best = score;
        prev[mask] = 31 - Math.clz32(bit);
      }
    }
    dp[mask] = best;
  }
  const groups: Balance[][] = [];
  let current: Balance[] = [];
  for (let mask = count - 1; mask;) {
    const i = prev[mask];
    current.push(items[i]);
    mask ^= 1 << i;
    if (sums[mask] === 0) {
      groups.push(current);
      current = [];
    }
  }
  return groups;
}
function settleGroup(items: Balance[]): Transfer[] {
  const debts = items.filter((b) => b.net < 0).map((b) => ({ id: b.id, amount: -b.net }));
  const credits = items.filter((b) => b.net > 0).map((b) => ({ id: b.id, amount: b.net }));
  const result: Transfer[] = [];
  while (debts.length && credits.length) {
    debts.sort((a, b) => b.amount - a.amount);
    credits.sort((a, b) => b.amount - a.amount);
    const debtor = debts[0],
      creditor = credits[0];
    const amount = Math.min(debtor.amount, creditor.amount);
    result.push({ from: debtor.id, to: creditor.id, amount });
    debtor.amount -= amount;
    creditor.amount -= amount;
    if (!debtor.amount) debts.shift();
    if (!creditor.amount) credits.shift();
  }
  return result;
}
