import type { Meeting } from "./types.ts";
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
