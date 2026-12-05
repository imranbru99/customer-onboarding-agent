import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { dateInputValue } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { updateAccount } from "@/server/account-actions";

export const metadata: Metadata = { title: "Edit account" };

export default async function EditAccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("accounts.write");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const account = await prisma.account.findUnique({ where: { id } });
  if (!account) notFound();
  const [playbooks, owners] = await Promise.all([
    prisma.playbook.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <section className="fm-narrow">
      <PageHead kicker="Edit account" title={account.company} lede="Changing the playbook label does not rebuild steps already copied onto this account." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={updateAccount} className="fm-card">
        <input type="hidden" name="id" value={account.id} />
        <Field label="Company">
          <input className="fm-input" name="company" required defaultValue={account.company} />
        </Field>
        <Field label="Sponsor">
          <input className="fm-input" name="sponsor" required defaultValue={account.sponsor} />
        </Field>
        <Field label="Sponsor email">
          <input className="fm-input" name="sponsorEmail" type="email" defaultValue={account.sponsorEmail} />
        </Field>
        <Field label="Playbook label">
          <select className="fm-select" name="playbookId" defaultValue={account.playbookId}>
            {playbooks.map((playbook) => (
              <option key={playbook.id} value={playbook.id}>
                {playbook.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Start date (UTC)">
          <input className="fm-input" type="date" name="startedOn" required defaultValue={dateInputValue(account.startedOn)} />
        </Field>
        {hasPerm(user, "users.write") ? (
          <Field label="Owner">
            <select className="fm-select" name="ownerId" defaultValue={account.ownerId}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
        <Field label="Notes">
          <textarea className="fm-textarea" name="notes" defaultValue={account.notes} />
        </Field>
        <button className="fm-btn" type="submit">
          Save account
        </button>
      </form>
    </section>
  );
}
