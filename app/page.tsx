"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { calculateSettlement, EXACT_LIMIT } from "../lib/settlement";
import type { Member, Expense, Rounding } from "../lib/settlement";

import { emptyMeeting, meetingStore, sampleMeeting } from "../lib/meeting-store";
import type { Meeting } from "../lib/meeting-store";

const won = (n: number) => n.toLocaleString("ko-KR") + "원";
const uuid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
type Draft = { id?: string; title: string; amount: string; payer: string; participants: string[] };
const newDraft = (members: Member[]): Draft => ({
  title: "",
  amount: "",
  payer: members[0]?.id ?? "",
  participants: members.map((m) => m.id),
});
const colors = ["#DCEBFF", "#DBF2E5", "#FCE4CB", "#F1E2FD", "#FDE0E5", "#DDECF0"];
function Avatar({ member, index = 0 }: { member?: Member; index?: number }) {
  return (
    <span className="avatar" style={{ background: colors[index % colors.length] }}>
      {member?.name.slice(0, 1) || "?"}
    </span>
  );
}
function Icon({
  name,
}: {
  name:
    | "receipt"
    | "users"
    | "plus"
    | "copy"
    | "reset"
    | "check"
    | "edit"
    | "close"
    | "arrow"
    | "wallet";
}) {
  const paths: Record<string, React.ReactNode> = {
    receipt: (
      <>
        <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" />
        <path d="M9 8h6M9 12h6" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    copy: (
      <>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M15 8V4H4v11h4" />
      </>
    ),
    reset: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    edit: (
      <>
        <path d="m14 5 5 5M5 19l4-1 11-11-5-5L4 13z" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="3" />
        <path d="M3 9h18M16 14h2" />
      </>
    ),
  };
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
export default function Home() {
  const { meeting, done, ready, storageOk, loadNotice } = useSyncExternalStore(
    meetingStore.subscribe,
    meetingStore.getSnapshot,
    meetingStore.getServerSnapshot,
  );
  const [draft, setDraft] = useState<Draft>(() => newDraft([]));
  const [memberName, setMemberName] = useState("");
  const [memberEdit, setMemberEdit] = useState<string | null>(null);
  const [rename, setRename] = useState("");
  const [noticeOverride, setNotice] = useState<string | null>(null);
  const notice = noticeOverride ?? loadNotice;
  const [error, setError] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const result = useMemo(
    () => calculateSettlement(meeting.members, meeting.expenses, meeting.unit),
    [meeting.members, meeting.expenses, meeting.unit],
  );
  const nameOf = (id: string) => meeting.members.find((m) => m.id === id)?.name ?? "이름 없음";
  const person = (id: string) => meeting.members.find((x) => x.id === id);
  const indexOf = (id: string) => meeting.members.findIndex((x) => x.id === id);
  const transferKey = (t: { from: string; to: string; amount: number }) =>
    JSON.stringify([t.from, t.to, t.amount]);
  const update = (next: Meeting) => {
    meetingStore.save({ ...next, demo: false }, []);
    setNotice("");
    setError("");
  };
  function reset(loadSample = false) {
    if (
      (meeting.members.length || meeting.expenses.length) &&
      !meeting.demo &&
      !window.confirm("현재 모임을 지우고 새로 시작할까요?")
    )
      return;
    const next = loadSample ? sampleMeeting() : emptyMeeting();
    meetingStore.save(next, []);
    setDraft(newDraft(next.members));
    setShowEditor(false);
    setMemberEdit(null);
    setError("");
    setNotice("");
  }
  function addMember(e: FormEvent) {
    e.preventDefault();
    const name = memberName.trim();
    if (!name) return;
    if (meeting.members.some((m) => m.name === name)) {
      setError("이미 있는 이름입니다.");
      return;
    }
    if (meeting.members.length >= 50) {
      setError("최대 50명까지 참여할 수 있습니다.");
      return;
    }
    const member = { id: uuid(), name };
    const next = [...meeting.members, member];
    update({ ...meeting, members: next });
    setMemberName("");
    setDraft((d) => ({
      ...d,
      payer: d.payer || member.id,
      participants: [...d.participants, member.id],
    }));
  }
  function saveName(id: string) {
    const name = rename.trim();
    if (!name || meeting.members.some((m) => m.id !== id && m.name === name)) {
      setError("비어 있거나 중복된 이름은 사용할 수 없습니다.");
      return;
    }
    update({ ...meeting, members: meeting.members.map((m) => (m.id === id ? { ...m, name } : m)) });
    setMemberEdit(null);
  }
  function removeMember(id: string) {
    if (meeting.expenses.some((e) => e.payer === id || e.participants.includes(id))) {
      setError("이 사람이 포함된 지출 내역을 먼저 수정하거나 삭제해 주세요.");
      return;
    }
    const next = meeting.members.filter((m) => m.id !== id);
    update({ ...meeting, members: next });
    setMemberEdit(null);
    setDraft((d) => ({
      ...d,
      payer: d.payer === id ? (next[0]?.id ?? "") : d.payer,
      participants: d.participants.filter((x) => x !== id),
    }));
  }
  function saveExpense(e: FormEvent) {
    e.preventDefault();
    const amount = Number(draft.amount);
    if (
      !draft.title.trim() ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > 1_000_000_000 ||
      !meeting.members.some((m) => m.id === draft.payer) ||
      !draft.participants.length
    ) {
      setError("내역, 결제 금액, 결제자와 비용을 나눌 사람을 모두 확인해 주세요.");
      return;
    }
    if (!draft.id && meeting.expenses.length >= 200) {
      setError("지출은 최대 200건까지 등록할 수 있습니다.");
      return;
    }
    const expense = {
      id: draft.id ?? uuid(),
      title: draft.title.trim(),
      amount,
      payer: draft.payer,
      participants: draft.participants,
    };
    const expenses = draft.id
      ? meeting.expenses.map((x) => (x.id === draft.id ? expense : x))
      : [...meeting.expenses, expense];
    update({ ...meeting, expenses });
    setDraft(newDraft(meeting.members));
    setShowEditor(false);
  }
  function editExpense(expense: Expense) {
    setDraft({ ...expense, amount: String(expense.amount) });
    setShowEditor(true);
    setError("");
  }
  function deleteExpense(id: string) {
    if (!window.confirm("이 지출 내역을 삭제할까요?")) return;
    update({ ...meeting, expenses: meeting.expenses.filter((e) => e.id !== id) });
    if (draft.id === id) {
      setDraft(newDraft(meeting.members));
      setShowEditor(false);
    }
  }
  async function copyResults() {
    const text = [
      meeting.title + " 정산",
      "총 지출: " + won(result.total),
      "",
      ...result.transfers.map((t) => nameOf(t.from) + " → " + nameOf(t.to) + " " + won(t.amount)),
      "",
      "송금 " +
        result.transfers.length +
        "건 / " +
        (meeting.unit === 1 ? "1원 단위" : meeting.unit + "원 미만 절사"),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setNotice("정산 결과를 복사했어요.");
    } catch {
      setNotice("복사할 수 없어요. 아래 결과를 선택해 복사해 주세요.");
    }
  }
  const completed = result.transfers.filter((t) => done.includes(transferKey(t))).length;
  return (
    <div className="shell">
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
      <main className="container">
        <section className="intro">
          <div>
            <div className="eyebrow">모임 정산</div>
            <h1>
              <input
                aria-label="모임 이름"
                value={meeting.title}
                maxLength={50}
                onChange={(e) =>
                  meetingStore.save({ ...meeting, title: e.target.value, demo: false }, done)
                }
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
        <div className="summary">
          <div className="metric">
            <span className="metric-icon">
              <Icon name="wallet" />
            </span>
            <span className="metric-label">총 지출</span>
            <strong>{won(result.total)}</strong>
            <span className="muted">{meeting.expenses.length}건의 결제</span>
          </div>
          <div className="metric">
            <span className="metric-icon">
              <Icon name="users" />
            </span>
            <span className="metric-label">참여 인원</span>
            <strong>
              {meeting.members.length}
              <small>명</small>
            </strong>
            <span className="muted">함께 정산할 사람</span>
          </div>
          <div className="metric emphasis">
            <span className="metric-icon">
              <Icon name="check" />
            </span>
            <span className="metric-label">최종 송금 횟수</span>
            <strong>
              {result.transfers.length}
              <small>건</small>
            </strong>
            <span className="muted">
              {result.originalTransfers}건에서{" "}
              {Math.max(0, result.originalTransfers - result.transfers.length)}건 감소
            </span>
          </div>
        </div>
        <div className="workspace">
          <div className="left-col">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>참여자</h2>
                  <p>정산에 포함할 사람을 추가하세요.</p>
                </div>
                <span className="count">{meeting.members.length}명</span>
              </div>
              {meeting.members.length > 0 && (
                <div className="members">
                  {meeting.members.map((m, i) => (
                    <div key={m.id} className="member">
                      <Avatar member={m} index={i} />
                      {memberEdit === m.id ? (
                        <form
                          className="rename-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            saveName(m.id);
                          }}
                        >
                          <input
                            aria-label="이름 수정"
                            value={rename}
                            onChange={(e) => setRename(e.target.value)}
                            maxLength={20}
                            autoFocus
                          />
                          <button type="submit" aria-label="이름 저장">
                            <Icon name="check" />
                          </button>
                          <button
                            type="button"
                            aria-label="수정 취소"
                            onClick={() => setMemberEdit(null)}
                          >
                            <Icon name="close" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <span>{m.name}</span>
                          <button
                            className="icon-btn"
                            aria-label={m.name + " 이름 수정"}
                            onClick={() => {
                              setRename(m.name);
                              setMemberEdit(m.id);
                            }}
                          >
                            <Icon name="edit" />
                          </button>
                          <button
                            className="icon-btn"
                            aria-label={m.name + " 삭제"}
                            onClick={() => removeMember(m.id)}
                          >
                            <Icon name="close" />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <form className="add-member" onSubmit={addMember}>
                <input
                  aria-label="참여자 이름"
                  placeholder="이름을 입력하세요"
                  maxLength={20}
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                />
                <button className="primary" type="submit" disabled={!memberName.trim()}>
                  <Icon name="plus" /> 추가
                </button>
              </form>
            </section>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>지출 내역</h2>
                  <p>누가 얼마를 냈고, 누가 함께 썼는지 기록하세요.</p>
                </div>
                <button
                  className="outline"
                  disabled={!meeting.members.length}
                  onClick={() => {
                    setDraft(newDraft(meeting.members));
                    setShowEditor((x) => !x);
                    setError("");
                  }}
                >
                  <Icon name="plus" /> 지출 추가
                </button>
              </div>
              {showEditor && (
                <form className="expense-form" onSubmit={saveExpense}>
                  <h3>{draft.id ? "지출 수정" : "새 지출"}</h3>
                  <label>
                    내역
                    <input
                      value={draft.title}
                      maxLength={60}
                      placeholder="예: 저녁 식사"
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      required
                    />
                  </label>
                  <div className="form-grid">
                    <label>
                      금액 (원)
                      <input
                        type="number"
                        min="1"
                        max="1000000000"
                        step="1"
                        inputMode="numeric"
                        placeholder="0"
                        value={draft.amount}
                        onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                        required
                      />
                    </label>
                    <label>
                      결제자
                      <select
                        value={draft.payer}
                        onChange={(e) => setDraft({ ...draft, payer: e.target.value })}
                        required
                      >
                        {meeting.members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="split-label">
                    <span>비용을 나눌 사람 ({draft.participants.length}명)</span>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          participants:
                            draft.participants.length === meeting.members.length
                              ? []
                              : meeting.members.map((m) => m.id),
                        })
                      }
                    >
                      {draft.participants.length === meeting.members.length
                        ? "전체 해제"
                        : "전체 선택"}
                    </button>
                  </div>
                  <div className="participant-list">
                    {meeting.members.map((m) => (
                      <label
                        className={
                          "participant " + (draft.participants.includes(m.id) ? "checked" : "")
                        }
                        key={m.id}
                      >
                        <input
                          type="checkbox"
                          checked={draft.participants.includes(m.id)}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              participants: e.target.checked
                                ? [...draft.participants, m.id]
                                : draft.participants.filter((id) => id !== m.id),
                            })
                          }
                        />
                        {m.name}
                      </label>
                    ))}
                  </div>
                  <div className="form-actions">
                    <button
                      className="ghost"
                      type="button"
                      onClick={() => {
                        setShowEditor(false);
                        setDraft(newDraft(meeting.members));
                        setError("");
                      }}
                    >
                      취소
                    </button>
                    <button className="primary" type="submit">
                      저장
                    </button>
                  </div>
                </form>
              )}
              <div className="expense-list">
                {meeting.expenses.length ? (
                  meeting.expenses.map((e) => (
                    <div className="expense" key={e.id}>
                      <span className="receipt-icon">
                        <Icon name="receipt" />
                      </span>
                      <div className="expense-detail">
                        <strong>{e.title}</strong>
                        <span>
                          {nameOf(e.payer)} 결제 · {e.participants.length}명 나눔
                        </span>
                        <span className="participant-names">
                          {e.participants.map(nameOf).join(", ")}
                        </span>
                      </div>
                      <div className="expense-right">
                        <strong>{won(e.amount)}</strong>
                        <span>
                          1인{" "}
                          {won(
                            Math.floor(e.amount / e.participants.length / meeting.unit) *
                              meeting.unit,
                          )}
                        </span>
                        <div className="expense-actions">
                          <button
                            className="icon-btn"
                            aria-label={e.title + " 수정"}
                            onClick={() => editExpense(e)}
                          >
                            <Icon name="edit" />
                          </button>
                          <button
                            className="icon-btn"
                            aria-label={e.title + " 삭제"}
                            onClick={() => deleteExpense(e.id)}
                          >
                            <Icon name="close" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    <Icon name="receipt" />
                    <strong>아직 지출 내역이 없어요</strong>
                    <span>
                      {meeting.members.length
                        ? "지출 추가 버튼으로 첫 결제를 기록하세요."
                        : "먼저 참여자를 추가해 주세요."}
                    </span>
                  </div>
                )}
              </div>
            </section>
            <section className="panel balance-panel">
              <div className="panel-heading">
                <div>
                  <h2>개인별 정산</h2>
                  <p>각자의 결제 금액과 실제 부담 금액을 비교합니다.</p>
                </div>
              </div>
              {result.balances.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>이름</th>
                        <th>결제</th>
                        <th>부담</th>
                        <th>차액</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.balances.map((b) => (
                        <tr key={b.id}>
                          <td>{nameOf(b.id)}</td>
                          <td>{won(b.paid)}</td>
                          <td>{won(b.owed)}</td>
                          <td className={b.net > 0 ? "positive" : b.net < 0 ? "negative" : ""}>
                            {b.net > 0 ? "+" : b.net < 0 ? "−" : ""}
                            {won(Math.abs(b.net))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty compact">참여자를 추가하면 차액을 확인할 수 있어요.</div>
              )}
            </section>
          </div>
          <aside className="right-col">
            <section className="panel rounding-panel">
              <div className="panel-heading">
                <div>
                  <h2>정산 설정</h2>
                  <p>나눠 떨어지지 않는 금액을 처리합니다.</p>
                </div>
              </div>
              <div className="round-options">
                {([1, 10, 100, 1000] as Rounding[]).map((u) => (
                  <button
                    key={u}
                    className={meeting.unit === u ? "selected" : ""}
                    onClick={() => update({ ...meeting, unit: u })}
                    aria-pressed={meeting.unit === u}
                  >
                    {u.toLocaleString()}원
                  </button>
                ))}
              </div>
              <p className="round-hint">
                {meeting.unit === 1 ? "1원 미만은" : meeting.unit + "원 미만은"} 버리고, 남은 금액은
                각 결제자가 부담합니다.
                {result.roundingLoss > 0 && (
                  <>
                    {" "}
                    이번 모임의 차액은 <strong>{won(result.roundingLoss)}</strong>입니다.
                  </>
                )}
              </p>
            </section>
            <section className="result-panel">
              <div className="result-heading">
                <div>
                  <div className="result-kicker">
                    <span className="green-dot" />{" "}
                    {result.exact ? "최소 송금 횟수" : "송금 횟수 절감"}
                  </div>
                  <h2>정산 결과</h2>
                </div>
                <button
                  className="copy-button"
                  onClick={copyResults}
                  disabled={!result.transfers.length}
                >
                  <Icon name="copy" /> 복사
                </button>
              </div>
              <div className="result-metric">
                <strong>
                  {result.transfers.length}
                  <small>건</small>
                </strong>
                <span>
                  {result.originalTransfers > result.transfers.length
                    ? result.originalTransfers +
                      "건의 개별 정산을 " +
                      result.transfers.length +
                      "건으로 줄였어요."
                    : "서로 보내고 받을 돈을 상계했어요."}
                </span>
              </div>
              {!result.exact && (
                <p className="algorithm-note">
                  차액이 있는 인원이 {EXACT_LIMIT}명을 초과해 빠른 근사 알고리즘을 적용합니다.
                </p>
              )}
              {result.transfers.length ? (
                <>
                  <div className="progress-label">
                    <span>송금 완료</span>
                    <span>
                      {completed}/{result.transfers.length}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div style={{ width: `${(completed / result.transfers.length) * 100}%` }} />
                  </div>
                  <div className="transfer-list">
                    {result.transfers.map((t) => {
                      const k = transferKey(t),
                        checked = done.includes(k);
                      return (
                        <div className={"transfer " + (checked ? "completed" : "")} key={k}>
                          <label className="transfer-check" title="송금 완료 표시">
                            <input
                              aria-label={nameOf(t.from) + "에서 " + nameOf(t.to) + " 송금 완료"}
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                meetingStore.save(
                                  meeting,
                                  e.target.checked ? [...done, k] : done.filter((x) => x !== k),
                                )
                              }
                            />
                          </label>
                          <div className="transfer-info">
                            <div className="transfer-names">
                              <Avatar member={person(t.from)} index={indexOf(t.from)} />
                              <span>{nameOf(t.from)}</span>
                              <Icon name="arrow" />
                              <Avatar member={person(t.to)} index={indexOf(t.to)} />
                              <span>{nameOf(t.to)}</span>
                            </div>
                            <strong>{won(t.amount)}</strong>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {completed === result.transfers.length && (
                    <div className="finish">
                      <Icon name="check" /> 모든 송금이 완료됐어요.
                    </div>
                  )}
                </>
              ) : (
                <div className="result-empty">
                  <Icon name="check" />
                  <strong>
                    {meeting.expenses.length ? "송금할 금액이 없어요" : "결제 내역을 입력하세요"}
                  </strong>
                  <span>
                    {meeting.expenses.length
                      ? "모든 사람의 차액이 0원입니다."
                      : "송금 결과가 자동으로 계산됩니다."}
                  </span>
                </div>
              )}
              <p className="result-foot">
                송금은 직접 진행해 주세요. 완료 체크는 이 기기에만 저장됩니다.
              </p>
            </section>
          </aside>
        </div>
        <footer>더치 · 비용은 나누고, 송금은 줄이고.</footer>
      </main>
    </div>
  );
}
