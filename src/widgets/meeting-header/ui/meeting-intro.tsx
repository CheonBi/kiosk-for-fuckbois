import type { Meeting } from "@/entities/meeting";
import { Icon } from "@/shared/ui";

export function MeetingIntro({
  meeting,
  ready,
  storageOk,
  reset,
  onRename,
}: {
  meeting: Meeting;
  ready: boolean;
  storageOk: boolean;
  reset: (loadSample?: boolean) => void;
  onRename: (title: string) => void;
}) {
  return (
    <>
      <section className="intro">
        <div>
          <div className="eyebrow">모임 정산</div>
          <h1>
            <input
              aria-label="모임 이름"
              value={meeting.title}
              maxLength={50}
              onChange={(e) => onRename(e.target.value)}
              placeholder="모임 이름"
            />
          </h1>
          <p>각자 결제한 비용을 모아, 송금을 한 번이라도 더 줄여보세요.</p>
        </div>
        <div className="save-status">
          <span className={"status-dot " + (!storageOk ? "warn" : "")} />
          {ready ? (storageOk ? "이 기기에 자동 저장됨" : "자동 저장 실패") : "불러오는 중"}
        </div>
      </section>
      {meeting.demo && (
        <div className="demo-banner">
          <span>예시 모임입니다. 내 모임을 정산하려면 새 정산을 눌러주세요.</span>
          <button onClick={() => reset()}>
            새 정산 <Icon name="arrow" />
          </button>
        </div>
      )}
    </>
  );
}
