import type { Metadata } from "next";
import "@/_app/styles/index.css";
export const metadata: Metadata = {
  title: "더치 · 모임 정산",
  description: "각자 결제한 비용을 정리하고 최소한의 송금으로 정산하세요.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
