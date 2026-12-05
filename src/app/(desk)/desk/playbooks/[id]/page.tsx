import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { createPlaybookStep, deletePlaybook } from "@/server/playbook-actions";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const playbook = await prisma.playbook.findUnique({ where: { id } });
  return { title: playbook?.name || "Playbook" };
}

export default async function PlaybookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const playbook = await prisma.playbook.findUnique({
    where: { id },
    include: { steps: { orderBy: { sortOrder: "asc" } }, accounts: { select: { id: true, company: true } } },
  });
  if (!playbook) notFound();
  const canWrite = hasPerm(user, "playbooks.write");
  return (
    <section>
      <PageHead kicker={playbook.audience || "Playbook"} title={playbook.name} lede={playbook.summary}>
        {canWrite ? (
          <Link className="fm-btn-sand" href={`/desk/playbooks/${playbook.id}/edit`}>
            Edit steps
          </Link>
        ) : null}
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <ol className="fm-station-list">
        {playbook.steps.map((step) => (
          <li className="fm-station" key={step.id}>
            <span className="fm-num">{String(step.sortOrder).padStart(2, "0")}</span>
            <div>
              <strong>{step.title}</strong>
              <div className="fm-muted">
                {step.stationKey} · offset {step.dueOffsetDays} days · {step.required ? "required" : "optional"}
              </div>
              <p>{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2>Accounts on this template</h2>
      <ul className="fm-list">
        {playbook.accounts.map((account) => (
          <li key={account.id}>
            <Link href={`/desk/accounts/${account.id}`}>{account.company}</Link>
          </li>
        ))}
      </ul>
      {canWrite ? (
        <form action={createPlaybookStep} className="fm-card" style={{ marginTop: "1rem" }}>
          <h2>Add a template step</h2>
          <input type="hidden" name="playbookId" value={playbook.id} />
          <div className="fm-inline">
            <label className="fm-field">
              <span className="fm-label">Title</span>
              <input className="fm-input" name="title" required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Station key</span>
              <input className="fm-input" name="stationKey" placeholder="kickoff" required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Order</span>
              <input className="fm-input" name="sortOrder" defaultValue={String(playbook.steps.length + 1)} />
            </label>
            <label className="fm-field">
              <span className="fm-label">Due offset days</span>
              <input className="fm-input" name="dueOffsetDays" defaultValue="0" />
            </label>
          </div>
          <label className="fm-check">
            <input type="checkbox" name="required" defaultChecked /> Required
          </label>
          <label className="fm-field">
            <span className="fm-label">Detail</span>
            <input className="fm-input" name="detail" />
          </label>
          <button className="fm-btn" type="submit">
            Add step
          </button>
        </form>
      ) : null}
      {canWrite ? (
        <form action={deletePlaybook} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={playbook.id} />
          <ConfirmButton label="Delete playbook" message="Delete this playbook? Accounts must be gone first." />
        </form>
      ) : null}
    </section>
  );
}
