import Link from "next/link";
import type { Metadata } from "next";
import { PageHead, StagePill } from "@/components/ui";
import { loadAccounts } from "@/lib/accounts";
import { stageLabel } from "@/lib/constants";

export const metadata: Metadata = { title: "Admin accounts" };

export default async function AdminAccountsPage() {
  const accounts = await loadAccounts();
  return (
    <section>
      <PageHead kicker="Accounts" title="Same lanes, chart room view" lede="Edits happen on the CSM desk. This table is the rollup the chart is drawn from." />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Owner</th>
              <th>Stage</th>
              <th>Progress</th>
              <th>Flag</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id}>
                <td>
                  <Link href={`/desk/accounts/${account.id}`}>{account.company}</Link>
                </td>
                <td>{account.owner.name}</td>
                <td>{stageLabel(account.stage)}</td>
                <td>{account.progress}%</td>
                <td>
                  <StagePill stage={account.stage} stalled={account.stalled} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
