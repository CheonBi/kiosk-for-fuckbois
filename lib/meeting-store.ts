import { calculateSettlement } from "./settlement.ts";
import type { Member, Expense, Rounding } from "./settlement.ts";

export type Meeting = {
  title: string;
  members: Member[];
  expenses: Expense[];
  unit: Rounding;
  demo: boolean;
};

type Snapshot = {
  meeting: Meeting;
  done: string[];
  ready: boolean;
  storageOk: boolean;
  loadNotice: string;
};

type StorageAdapter = Pick<Storage, "getItem" | "setItem">;
const STORAGE_KEY = "dutch-settlement-v1";
const LOAD_ERROR = "이전 저장 데이터를 불러오지 못했습니다. 새로 시작합니다.";

export const sampleMeeting = (): Meeting => ({
  title: "친구들과 저녁 모임",
  demo: true,
  unit: 10,
  members: [
    { id: "a", name: "가람" },
    { id: "b", name: "나래" },
    { id: "c", name: "다온" },
    { id: "d", name: "라온" },
  ],
  expenses: [
    { id: "e1", title: "저녁 식사", amount: 83000, payer: "a", participants: ["a", "b", "c", "d"] },
    { id: "e2", title: "카페", amount: 24500, payer: "b", participants: ["a", "b", "c", "d"] },
    { id: "e3", title: "노래방", amount: 21000, payer: "c", participants: ["a", "b", "c"] },
  ],
});

export const emptyMeeting = (): Meeting => ({
  title: "새 모임",
  members: [],
  expenses: [],
  unit: 10,
  demo: false,
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMember(value: unknown): value is Member {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string";
}

function isExpense(value: unknown): value is Expense {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.amount === "number" &&
    typeof value.payer === "string" &&
    Array.isArray(value.participants) &&
    value.participants.every((id: unknown) => typeof id === "string")
  );
}

function isMeeting(value: unknown): value is Meeting {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.demo === "boolean" &&
    (value.unit === 1 || value.unit === 10 || value.unit === 100 || value.unit === 1000) &&
    Array.isArray(value.members) &&
    value.members.every(isMember) &&
    Array.isArray(value.expenses) &&
    value.expenses.every(isExpense)
  );
}

function load(storage: StorageAdapter): Pick<Snapshot, "meeting" | "done"> | null {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return null;

  const data: unknown = JSON.parse(raw);
  if (!isRecord(data) || !isMeeting(data.meeting)) {
    throw new Error("Invalid stored meeting");
  }

  calculateSettlement(data.meeting.members, data.meeting.expenses, data.meeting.unit);
  const done = Array.isArray(data.done)
    ? data.done.filter((value: unknown): value is string => typeof value === "string")
    : [];
  return { meeting: data.meeting, done };
}

/**
 * Cache snapshots for useSyncExternalStore. The server and first hydration
 * render use an identical sample; the browser loads its own stored data.
 */
export function createMeetingStore(getStorage: () => StorageAdapter) {
  const serverSnapshot: Snapshot = {
    meeting: sampleMeeting(),
    done: [],
    ready: false,
    storageOk: true,
    loadNotice: "",
  };

  let clientSnapshot: Snapshot | undefined;
  const listeners = new Set<() => void>();

  function getSnapshot(): Snapshot {
    if (clientSnapshot) return clientSnapshot;

    const initial: Snapshot = { ...serverSnapshot, ready: true };
    try {
      const stored = load(getStorage());
      clientSnapshot = stored ? { ...initial, ...stored } : initial;
    } catch {
      clientSnapshot = { ...initial, storageOk: false, loadNotice: LOAD_ERROR };
    }
    return clientSnapshot;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function save(meeting: Meeting, done: string[]) {
    let storageOk = true;
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify({ meeting, done }));
    } catch {
      storageOk = false;
    }
    clientSnapshot = { meeting, done, ready: true, storageOk, loadNotice: "" };
    listeners.forEach((listener) => listener());
  }

  return {
    getServerSnapshot: () => serverSnapshot,
    getSnapshot,
    subscribe,
    save,
  };
}

export const meetingStore = createMeetingStore(() => window.localStorage);
