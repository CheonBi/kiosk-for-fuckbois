import { Icon } from "./icon";

export function Feedback({
  error,
  notice,
  setError,
  setNotice,
}: {
  error: string;
  notice: string;
  setError: (value: string) => void;
  setNotice: (value: string) => void;
}) {
  return (
    <>
      {error && (
        <div role="alert" className="alert">
          {error}
          <button aria-label="오류 닫기" onClick={() => setError("")}>
            <Icon name="close" />
          </button>
        </div>
      )}
      {notice && (
        <div role="status" className="notice">
          {notice}
          <button aria-label="알림 닫기" onClick={() => setNotice("")}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </>
  );
}
