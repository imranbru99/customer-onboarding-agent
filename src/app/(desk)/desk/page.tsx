import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { AccountTrack } from "@/components/track";
import { stageCounts } from "@/lib/accounts";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Lane" };

export default async function DeskHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const flash = await readFlash(searchParams);
  const { accounts, stalled, average } = await stageCounts();
  const dueSoon = accounts.reduce(
    (sum, account) => sum + account.steps.filter((step) => step.required && step.status !== "done" && step.overdueDays <= 0 && step.overdueDays > -8 && step.dueOn).length,
    0,
  );
  return (
    <section>
      <p className="fm-kicker">CSM desk</p>
      <h1>Today&apos;s lanes</h1>
      <Flash notice={flash.notice} error={flash.error} />
      {!hasPerm(user, "accounts.write") ? (
        <p className="fm-card-mint">You can follow every lane. Step updates stay with the customer team.</p>
      ) : null}
      <div className="fm-grid-4">
        <article className="fm-card fm-stat">
          <span className="fm-muted">Accounts</span>
          <b>{accounts.length}</b>
        </article>
        <article className="fm-card fm-stat">
          <span className="fm-muted">Average progress</span>
          <b>{average}%</b>
        </article>
        <article className="fm-card fm-stat">
          <span className="fm-muted">Stalled now</span>
          <b>{stalled}</b>
        </article>
        <article className="fm-card fm-stat">
          <span className="fm-muted">Due within 7 days</span>
          <b>{dueSoon}</b>
        </article>
      </div>
      <div style={{ marginTop: "1rem" }}>
        {accounts.map((account) => (
          <AccountTrack
            key={account.id}
            href={`/desk/accounts/${account.id}`}
            company={account.company}
            sponsor={account.sponsor}
            progress={account.progress}
            done={account.done}
            total={account.total}
            stage={account.stage}
            stalled={account.stalled}
            steps={account.steps}
          />
        ))}
      </div>
      <p>
        <Link href="/desk/accounts">Open the account list</Link>
      </p>
    </section>
  );
}
