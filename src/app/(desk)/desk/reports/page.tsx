import type { Metadata } from "next";
import { StageChart } from "@/components/charts";
import { PageHead } from "@/components/ui";
import { stageCounts } from "@/lib/accounts";
import { stageLabel } from "@/lib/constants";
import { requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Progress" };

export default async function ReportsPage() {
  await requirePerm("desk.enter");
  const summary = await stageCounts();
  return (
    <section>
      <PageHead
        kicker="Progress"
        title="Required work, not activity"
        lede={`Average progress across ${summary.accounts.length} accounts is ${summary.average}%. Stalled accounts are ${summary.stalled}.`}
      />
      <StageChart counts={summary.counts} stalled={summary.stalled} flagged={summary.flagged} />
      <div className="fm-table-wrap" style={{ marginTop: "1rem" }}>
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Stage</th>
              <th>Done</th>
              <th>Progress</th>
              <th>Stalled</th>
            </tr>
          </thead>
          <tbody>
            {summary.accounts.map((account) => (
              <tr key={account.id}>
                <td>{account.company}</td>
                <td>{stageLabel(account.stage)}</td>
                <td>
                  {account.done}/{account.total}
                </td>
                <td>{account.progress}%</td>
                <td>{account.stalled ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
