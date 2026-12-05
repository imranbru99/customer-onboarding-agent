import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Empty, PageHead } from "@/components/ui";
import { loadAccounts } from "@/lib/accounts";
import { formatDay } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { isStallWatchEnabled } from "@/lib/settings";
import { hasPerm, requirePerm } from "@/lib/session";
import { enqueueStall, runJobQueue } from "@/server/system-actions";

export const metadata: Metadata = { title: "Stall watch" };

export default async function WatchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const flash = await readFlash(searchParams);
  const [accounts, enabled] = await Promise.all([loadAccounts(), isStallWatchEnabled()]);
  const stalled = accounts.filter((account) => account.stalled);
  return (
    <section>
      <PageHead
        kicker="Stall watch"
        title={stalled.length === 1 ? "1 account is stalled" : `${stalled.length} accounts are stalled`}
        lede="A required step older than its due date flags the account. Dates are compared with the start of today in UTC."
      />
      <Flash notice={flash.notice} error={flash.error} />
      <p className={enabled ? "fm-card-mint" : "fm-card"}>
        stallWatchEnabled is {enabled ? "on" : "off"}. The list below is the live date check
        {enabled ? ". The job may also leave a notice for the owner." : ". The job will skip flagging until the setting is on."}
      </p>
      {hasPerm(user, "jobs.run") ? (
        <div className="fm-actions">
          <form action={enqueueStall}>
            <input type="hidden" name="return" value="desk" />
            <button className="fm-btn" type="submit">
              Queue ONBOARD_STALL
            </button>
          </form>
          <form action={runJobQueue}>
            <input type="hidden" name="return" value="desk" />
            <button className="fm-btn-sand" type="submit">
              Run queue
            </button>
          </form>
        </div>
      ) : null}
      {stalled.length === 0 ? (
        <Empty title="Nothing is past due" body="Every required step is done or still due today or later." />
      ) : (
        stalled.map((account) => (
          <article className="fm-card" key={account.id} style={{ marginTop: "0.8rem" }}>
            <h2>
              <Link href={`/desk/accounts/${account.id}`}>{account.company}</Link>
            </h2>
            <p>
              Owner {account.owner.name}. Stage {account.stage}. Progress {account.progress}%.
            </p>
            <ul className="fm-list">
              {account.late.map((step) => (
                <li key={step.id}>
                  {step.title} was due {formatDay(step.dueOn)} and is still {step.status}.
                </li>
              ))}
            </ul>
          </article>
        ))
      )}
    </section>
  );
}
