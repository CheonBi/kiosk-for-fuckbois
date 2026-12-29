import { Icon } from "@/shared/ui";

export function MeetingHeader({ reset }: { reset: (loadSample?: boolean) => void }) {
  return (
    <header className="topbar">
      <div className="top-inner">
        <a className="brand" href="./" aria-label="더치 홈">
          <span className="brand-icon">
            <Icon name="wallet" />
          </span>
          <span>
            더치<span className="brand-dot">.</span>
          </span>
        </a>
        <span className="header-sub">모임 비용 정산</span>
        <div className="header-actions">
          <button className="ghost light" onClick={() => reset(true)}>
            예시 불러오기
          </button>
          <button className="outline light" onClick={() => reset()}>
            <Icon name="reset" /> 새 정산
          </button>
        </div>
      </div>
    </header>
  );
}
