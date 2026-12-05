import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Playbooks" };

export default async function PlaybooksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const flash = await readFlash(searchParams);
  const playbooks = await prisma.playbook.findMany({
    orderBy: { name: "asc" },
    include: { steps: { orderBy: { sortOrder: "asc" } }, _count: { select: { accounts: true } } },
  });
  return (
    <section>
      <PageHead kicker="Playbooks" title="Templates, not the live steps" lede="An account copies the steps when it is created. Later edits to the template do not rewrite open accounts.">
        {hasPerm(user, "playbooks.write") ? (
          <Link className="fm-btn" href="/desk/playbooks/new">
            New playbook
          </Link>
        ) : null}
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <div className="fm-grid-2">
        {playbooks.map((playbook) => (
          <article className="fm-card" key={playbook.id}>
            <p className="fm-kicker">{playbook.active ? "Active" : "Hidden from new accounts"}</p>
            <h2>
              <Link href={`/desk/playbooks/${playbook.id}`}>{playbook.name}</Link>
            </h2>
            <p>{playbook.summary}</p>
            <p className="fm-muted">
              {playbook._count.accounts} accounts · {playbook.steps.filter((step) => step.required).length} required steps
            </p>
            <ol className="fm-list">
              {playbook.steps.map((step) => (
                <li key={step.id}>
                  {step.title} · due +{step.dueOffsetDays} days {step.required ? "" : "(optional)"}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
