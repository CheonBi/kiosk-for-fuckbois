import { transferKey } from "../../../entities/meeting/index.ts";
import type { Transfer } from "@/entities/meeting";

export function toggleTransfer(done: string[], transfer: Transfer, checked: boolean) {
  const key = transferKey(transfer);
  return checked ? [...new Set([...done, key])] : done.filter((value) => value !== key);
}
