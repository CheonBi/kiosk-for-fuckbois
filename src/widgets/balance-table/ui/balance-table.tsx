import { getMemberName } from "@/entities/meeting";
import type { Meeting, Balance } from "@/entities/meeting";
import { won } from "@/shared/lib";

export function BalanceTable({ meeting, balances }: { meeting: Meeting; balances: Balance[] }) {
  const nameOf = (id: string) => getMemberName(meeting.members, id);
  return (
    <section className="panel balance-panel">
      <div className="panel-heading">
        <div>
          <h2>개인별 정산</h2>
          <p>각자의 결제 금액과 실제 부담 금액을 비교합니다.</p>
        </div>
      </div>
      {balances.length ? (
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
              {balances.map((b) => (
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
  );
}
