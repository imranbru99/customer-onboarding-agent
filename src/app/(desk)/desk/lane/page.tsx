import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { loadAccounts } from "@/lib/accounts";
import { formatDay } from "@/lib/format";
import { requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Due dates" };

export default async function LanePage() {
  await requirePerm("desk.enter");
  const accounts = await loadAccounts();
  const rows = accounts
    .flatMap((account) =>
      account.steps
        .filter((step) => step.required && step.status !== "done" && step.dueOn)
        .map((step) => ({ account, step })),
    )
    .sort((a, b) => (a.step.dueOn?.getTime() || 0) - (b.step.dueOn?.getTime() || 0));
  return (
    <section>
      <PageHead kicker="Due dates" title="Open required steps, earliest first" lede="Past dates are the stall. Today is still on time. Optional review steps are left off this list." />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Due</th>
              <th>Account</th>
              <th>Step</th>
              <th>Status</th>
              <th>Reading</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ account, step }) => (
              <tr key={step.id}>
                <td>{formatDay(step.dueOn)}</td>
                <td>
                  <Link href={`/desk/accounts/${account.id}`}>{account.company}</Link>
                </td>
                <td>{step.title}</td>
                <td>{step.status}</td>
                <td>{step.stalled ? `${step.overdueDays} days late` : step.overdueDays === 0 ? "Due today" : `Due in ${Math.abs(step.overdueDays)} days`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
