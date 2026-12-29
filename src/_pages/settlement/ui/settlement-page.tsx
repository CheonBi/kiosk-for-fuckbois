"use client";

import { MeetingHeader, MeetingIntro } from "@/widgets/meeting-header";
import { MeetingEditor } from "@/widgets/meeting-editor";
import { SettlementSummary } from "@/widgets/settlement-summary";
import { BalanceTable } from "@/widgets/balance-table";
import { SettlementResultPanel } from "@/widgets/settlement-result";
import { RoundingPanel } from "@/features/configure-rounding";
import { Feedback } from "@/shared/ui";
import { useSettlementPage } from "../model/use-settlement-page";

export function SettlementPage() {
  const {
    meeting,
    done,
    ready,
    storageOk,
    notice,
    setNotice,
    error,
    setError,
    editorKey,
    result,
    update,
    reset,
    rename,
    setDone,
  } = useSettlementPage();

  return (
    <div className="shell">
      <MeetingHeader reset={reset} />
      <main className="container">
        <MeetingIntro
          meeting={meeting}
          ready={ready}
          storageOk={storageOk}
          reset={reset}
          onRename={rename}
        />
        <Feedback error={error} notice={notice} setError={setError} setNotice={setNotice} />
        <SettlementSummary meeting={meeting} result={result} />
        <div className="workspace">
          <div className="left-col">
            <MeetingEditor key={editorKey} meeting={meeting} update={update} setError={setError} />
            <BalanceTable meeting={meeting} balances={result.balances} />
          </div>
          <aside className="right-col">
            <RoundingPanel meeting={meeting} roundingLoss={result.roundingLoss} update={update} />
            <SettlementResultPanel
              meeting={meeting}
              result={result}
              done={done}
              onNotice={setNotice}
              onDoneChange={setDone}
            />
          </aside>
        </div>
        <footer>더치 · 비용은 나누고, 송금은 줄이고.</footer>
      </main>
    </div>
  );
}
