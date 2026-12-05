import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { deletePlaybookStep, updatePlaybook, updatePlaybookStep } from "@/server/playbook-actions";

export const metadata: Metadata = { title: "Edit playbook" };

export default async function EditPlaybookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("playbooks.write");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const playbook = await prisma.playbook.findUnique({
    where: { id },
    include: { steps: { orderBy: { sortOrder: "asc" } } },
  });
  if (!playbook) notFound();
  return (
    <section>
      <PageHead kicker="Edit template" title={playbook.name} lede="Open accounts keep their own steps." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={updatePlaybook} className="fm-card">
        <input type="hidden" name="id" value={playbook.id} />
        <Field label="Name">
          <input className="fm-input" name="name" defaultValue={playbook.name} required />
        </Field>
        <Field label="Slug">
          <input className="fm-input" name="slug" defaultValue={playbook.slug} required />
        </Field>
        <Field label="Audience">
          <input className="fm-input" name="audience" defaultValue={playbook.audience} />
        </Field>
        <Field label="Summary">
          <textarea className="fm-textarea" name="summary" defaultValue={playbook.summary} required />
        </Field>
        <label className="fm-check">
          <input type="checkbox" name="active" defaultChecked={playbook.active} /> Active for new accounts
        </label>
        <button className="fm-btn" type="submit">
          Save playbook
        </button>
      </form>
      {playbook.steps.map((step) => (
        <form action={updatePlaybookStep} className="fm-card" key={step.id} style={{ marginTop: "0.8rem" }}>
          <input type="hidden" name="id" value={step.id} />
          <div className="fm-inline">
            <label className="fm-field">
              <span className="fm-label">Title</span>
              <input className="fm-input" name="title" defaultValue={step.title} required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Station</span>
              <input className="fm-input" name="stationKey" defaultValue={step.stationKey} required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Order</span>
              <input className="fm-input" name="sortOrder" defaultValue={String(step.sortOrder)} required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Offset days</span>
              <input className="fm-input" name="dueOffsetDays" defaultValue={String(step.dueOffsetDays)} required />
            </label>
          </div>
          <label className="fm-field">
            <span className="fm-label">Detail</span>
            <input className="fm-input" name="detail" defaultValue={step.detail} />
          </label>
          <label className="fm-check">
            <input type="checkbox" name="required" defaultChecked={step.required} /> Required
          </label>
          <button className="fm-btn" type="submit">
            Save step
          </button>
          <button className="fm-btn-danger" type="submit" formAction={deletePlaybookStep}>
            Remove step
          </button>
        </form>
      ))}
      <p className="fm-muted">Removing a template step does not delete the copy already on an account.</p>
    </section>
  );
}
