import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { AccountTrack } from "@/components/track";
import { Empty, PageHead } from "@/components/ui";
import { CHART_STAGES, stageLabel } from "@/lib/constants";
import { loadAccounts } from "@/lib/accounts";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Accounts" };

export default async function AccountsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const flash = await readFlash(searchParams);
  const all = await loadAccounts();
  const q = flash.q.toLowerCase();
  const stage = flash.stage;
  const accounts = all.filter((account) => {
    const haystack = `${account.company} ${account.sponsor} ${account.owner.name}`.toLowerCase();
    if (q && !haystack.includes(q)) return false;
    if (stage === "stalled") return account.stalled;
    if (stage && stage !== "all") return account.stage === stage;
    return true;
  });
  return (
    <section>
      <PageHead kicker="Accounts" title="Every company on a playbook" lede="Filter by stage or by the word stalled. Progress is recomputed from required steps.">
        {hasPerm(user, "accounts.write") ? (
          <Link className="fm-btn" href="/desk/accounts/new">
            New account
          </Link>
        ) : null}
        {/* File download, not an in-app page. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="fm-btn-sand" href="/desk/accounts/export">
          Download CSV
        </a>
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <form className="fm-search" method="get">
        <label className="fm-field">
          <span className="fm-label">Search</span>
          <input className="fm-input" name="q" defaultValue={flash.q} placeholder="Company, sponsor, owner" />
        </label>
        <label className="fm-field">
          <span className="fm-label">Stage</span>
          <select className="fm-select" name="stage" defaultValue={stage || "all"}>
            <option value="all">All stages</option>
            <option value="stalled">Stalled only</option>
            {CHART_STAGES.map((key) => (
              <option key={key} value={key}>
                {stageLabel(key)}
              </option>
            ))}
          </select>
        </label>
        <button className="fm-btn" type="submit">
          Filter
        </button>
      </form>
      {accounts.length === 0 ? (
        <Empty title="No accounts match" body="Clear the filter or open a new account from a playbook." href="/desk/accounts" label="Show all" />
      ) : (
        accounts.map((account) => (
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
        ))
      )}
    </section>
  );
}
