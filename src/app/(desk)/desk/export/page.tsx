import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { loadAccounts } from "@/lib/accounts";
import { requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "CSV export" };

export default async function ExportPage() {
  await requirePerm("desk.enter");
  const accounts = await loadAccounts();
  const stalled = accounts.filter((account) => account.stalled).length;
  return (
    <section className="fm-narrow">
      <PageHead kicker="CSV" title="Take the lanes with you" lede="The file is built from the same date check as the desk. It includes progress, stage, and the names of late required steps." />
      <div className="fm-card">
        <p>
          {accounts.length} accounts, {stalled} stalled, ready in one file.
        </p>
        {/* File download, not an in-app page. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="fm-btn" href="/desk/accounts/export">
          Download firstmile-accounts.csv
        </a>
      </div>
      <h2>Columns</h2>
      <p>Company, sponsor, sponsor email, owner, playbook, stage, progress percent, required done, required total, stalled, watch flagged, started, late steps.</p>
    </section>
  );
}
