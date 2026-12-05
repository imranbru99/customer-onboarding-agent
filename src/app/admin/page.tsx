import type { Metadata } from "next";
import Link from "next/link";
import { StageChart } from "@/components/charts";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { stageCounts } from "@/lib/accounts";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { isStallWatchEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Chart room" };

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const flash = await readFlash(searchParams);
  const [summary, enabled, recent, jobs] = await Promise.all([
    stageCounts(),
    isStallWatchEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: true } }),
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
  ]);
  return (
    <section>
      <PageHead kicker="Chart room" title="Accounts by stage" lede={`Stall watch is ${enabled ? "on" : "off"}. The stalled count uses today's UTC date.`} />
      <Flash notice={flash.notice} error={flash.error} />
      <StageChart counts={summary.counts} stalled={summary.stalled} flagged={summary.flagged} />
      <div className="fm-grid-2" style={{ marginTop: "1rem" }}>
        <section className="fm-card">
          <h2>Recent audit</h2>
          <ul className="fm-list">
            {recent.map((row) => (
              <li key={row.id}>
                {row.action} · {row.entityType} · {row.user?.name || "system"} · {formatWhen(row.createdAt)}
              </li>
            ))}
          </ul>
          <Link href="/admin/audit">Open the log</Link>
        </section>
        <section className="fm-card">
          <h2>Jobs</h2>
          <ul className="fm-list">
            {jobs.map((job) => (
              <li key={job.id}>
                {job.type} · {job.status}
              </li>
            ))}
          </ul>
          <Link href="/admin/jobs">Run ONBOARD_STALL</Link>
        </section>
      </div>
    </section>
  );
}
