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
export type Meeting = {
  title: string;
  members: Member[];
  expenses: Expense[];
  unit: Rounding;
  demo: boolean;
};

export type SettlementResult = {
  total: number;
  balances: Balance[];
  transfers: Transfer[];
  originalTransfers: number;
  roundingLoss: number;
  exact: boolean;
};
