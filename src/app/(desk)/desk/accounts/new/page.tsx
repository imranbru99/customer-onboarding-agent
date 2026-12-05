import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { dateInputValue } from "@/lib/format";
import { hasPerm, requirePerm } from "@/lib/session";
import { createAccount } from "@/server/account-actions";
import { startOfUtcDay } from "@/lib/progress";

export const metadata: Metadata = { title: "New account" };

export default async function NewAccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("accounts.write");
  const flash = await readFlash(searchParams);
  const [playbooks, owners] = await Promise.all([
    prisma.playbook.findMany({ where: { active: true }, orderBy: { name: "asc" }, include: { steps: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, include: { role: true } }),
  ]);
  return (
    <section className="fm-narrow">
      <PageHead kicker="New account" title="Copy a playbook onto a company" lede="Due dates are the start date plus each step's offset. You can move them after the copy." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={createAccount} className="fm-card">
        <Field label="Company">
          <input className="fm-input" name="company" required minLength={2} maxLength={120} />
        </Field>
        <Field label="Sponsor">
          <input className="fm-input" name="sponsor" required minLength={2} maxLength={120} />
        </Field>
        <Field label="Sponsor email">
          <input className="fm-input" name="sponsorEmail" type="email" />
        </Field>
        <Field label="Playbook">
          <select className="fm-select" name="playbookId" required defaultValue={playbooks[0]?.id}>
            {playbooks.map((playbook) => (
              <option key={playbook.id} value={playbook.id}>
                {playbook.name} ({playbook.steps.length} steps)
              </option>
            ))}
          </select>
        </Field>
        <Field label="Start date (UTC)">
          <input className="fm-input" type="date" name="startedOn" required defaultValue={dateInputValue(startOfUtcDay(new Date()))} />
        </Field>
        {hasPerm(user, "users.write") ? (
          <Field label="Owner">
            <select className="fm-select" name="ownerId" defaultValue={user.id}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} · {owner.role.name}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label="Notes">
          <textarea className="fm-textarea" name="notes" maxLength={4000} />
        </Field>
        <button className="fm-btn" type="submit">
          Create account
        </button>
      </form>
    </section>
  );
}
