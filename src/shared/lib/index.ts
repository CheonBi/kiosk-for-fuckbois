export const won = (n: number) => n.toLocaleString("ko-KR") + "원";
export const uuid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
