import type { Transfer } from "../model/types.ts";
export function transferKey(transfer: Transfer) {
  return JSON.stringify([transfer.from, transfer.to, transfer.amount]);
}
