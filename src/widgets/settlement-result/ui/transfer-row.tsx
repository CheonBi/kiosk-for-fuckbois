import { getMemberName, getMemberIndex, transferKey } from "@/entities/meeting";
import type { Meeting, Transfer } from "@/entities/meeting";
import { TransferCheckbox } from "@/features/complete-transfer";
import { Avatar, Icon } from "@/shared/ui";
import { won } from "@/shared/lib";

export function TransferRow({
  meeting,
  transfer: t,
  done,
  onDoneChange,
}: {
  meeting: Meeting;
  transfer: Transfer;
  done: string[];
  onDoneChange: (done: string[]) => void;
}) {
  const k = transferKey(t);
  const checked = done.includes(k);
  const nameOf = (id: string) => getMemberName(meeting.members, id);
  const indexOf = (id: string) => getMemberIndex(meeting.members, id);
  return (
    <div className={"transfer " + (checked ? "completed" : "")} key={k}>
      <TransferCheckbox
        label={nameOf(t.from) + "에서 " + nameOf(t.to) + " 송금 완료"}
        transfer={t}
        done={done}
        onChange={onDoneChange}
      />
      <div className="transfer-info">
        <div className="transfer-names">
          <Avatar name={nameOf(t.from)} index={indexOf(t.from)} />
          <span>{nameOf(t.from)}</span>
          <Icon name="arrow" />
          <Avatar name={nameOf(t.to)} index={indexOf(t.to)} />
          <span>{nameOf(t.to)}</span>
        </div>
        <strong>{won(t.amount)}</strong>
      </div>
    </div>
  );
}
