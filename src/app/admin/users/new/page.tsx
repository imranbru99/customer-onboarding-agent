import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { createUser } from "@/server/people-actions";

export const metadata: Metadata = { title: "New user" };

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePerm("users.write");
  const flash = await readFlash(searchParams);
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = hasPerm(actor, "roles.write") ? roles : roles.filter((role) => role.key !== "admin");
  return (
    <section className="fm-narrow">
      <PageHead kicker="New user" title="Add someone to the desk" />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={createUser} className="fm-card">
        <Field label="Name">
          <input className="fm-input" name="name" required />
        </Field>
        <Field label="Email">
          <input className="fm-input" name="email" type="email" required />
        </Field>
        <Field label="Title">
          <input className="fm-input" name="title" />
        </Field>
        <Field label="Role">
          <select className="fm-select" name="roleId" required>
            {choices.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Password">
          <input className="fm-input" name="password" type="password" required />
        </Field>
        <button className="fm-btn" type="submit">
          Create user
        </button>
      </form>
    </section>
  );
}
