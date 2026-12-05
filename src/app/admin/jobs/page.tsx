import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { isStallWatchEnabled } from "@/lib/settings";
import { requirePerm } from "@/lib/session";
import { enqueueStall, runJobQueue } from "@/server/system-actions";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("jobs.run");
  const flash = await readFlash(searchParams);
  const [jobs, enabled] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    isStallWatchEnabled(),
  ]);
  return (
    <section>
      <PageHead
        kicker="Jobs"
        title="ONBOARD_STALL"
        lede={`The only handler is the stall scan. stallWatchEnabled is ${enabled ? "on" : "off"}. When it is off, the job finishes without flagging accounts.`}
      >
        <form action={enqueueStall}>
          <button className="fm-btn" type="submit">
            Queue scan
          </button>
        </form>
        <form action={runJobQueue}>
          <button className="fm-btn-sand" type="submit">
            Run queue
          </button>
        </form>
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>Attempts</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{formatWhen(job.createdAt)}</td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>
                  {job.attempts}/{job.maxAttempts}
                </td>
                <td>{job.lastError || job.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
