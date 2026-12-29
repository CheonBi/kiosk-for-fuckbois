import { transferKey } from "@/entities/meeting";
import type { Transfer } from "@/entities/meeting";
import { toggleTransfer } from "../model/toggle-transfer";

export function TransferCheckbox({
  label,
  transfer,
  done,
  onChange,
}: {
  label: string;
  transfer: Transfer;
  done: string[];
  onChange: (done: string[]) => void;
}) {
  return (
    <label className="transfer-check" title="송금 완료 표시">
      <input
        aria-label={label}
        type="checkbox"
        checked={done.includes(transferKey(transfer))}
        onChange={(event) => onChange(toggleTransfer(done, transfer, event.target.checked))}
      />
    </label>
  );
}
