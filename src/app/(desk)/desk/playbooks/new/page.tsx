import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { createPlaybook } from "@/server/playbook-actions";

export const metadata: Metadata = { title: "New playbook" };

export default async function NewPlaybookPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("playbooks.write");
  const flash = await readFlash(searchParams);
  return (
    <section className="fm-narrow">
      <PageHead kicker="New playbook" title="Name the route before the steps" />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={createPlaybook} className="fm-card">
        <Field label="Name">
          <input className="fm-input" name="name" required minLength={2} />
        </Field>
        <Field label="Slug">
          <input className="fm-input" name="slug" placeholder="left blank to generate" />
        </Field>
        <Field label="Who it is for">
          <input className="fm-input" name="audience" />
        </Field>
        <Field label="Summary">
          <textarea className="fm-textarea" name="summary" required minLength={12} />
        </Field>
        <button className="fm-btn" type="submit">
          Create playbook
        </button>
      </form>
    </section>
  );
}
