import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { deleteUser, updateUser } from "@/server/people-actions";

export const metadata: Metadata = { title: "Edit user" };

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePerm("admin.enter");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const canWrite = hasPerm(actor, "users.write");
  const canDelete = hasPerm(actor, "users.delete");
  const canAssignRole = hasPerm(actor, "roles.write");
  return (
    <section className="fm-narrow">
      <PageHead kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash notice={flash.notice} error={flash.error} />
      {canWrite ? (
        <form action={updateUser} className="fm-card">
          <input type="hidden" name="id" value={user.id} />
          <Field label="Name">
            <input className="fm-input" name="name" defaultValue={user.name} required />
          </Field>
          <Field label="Email">
            <input className="fm-input" name="email" type="email" defaultValue={user.email} required />
          </Field>
          <Field label="Title">
            <input className="fm-input" name="title" defaultValue={user.title} />
          </Field>
          <Field label="Role">
            {canAssignRole ? (
              <select className="fm-select" name="roleId" defaultValue={user.roleId}>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            ) : (
              <>
                <input type="hidden" name="roleId" value={user.roleId} />
                <input className="fm-input" value={user.role.name} disabled />
              </>
            )}
          </Field>
          <Field label="New password">
            <input className="fm-input" name="password" type="password" placeholder="Leave blank to keep" />
          </Field>
          <button className="fm-btn" type="submit">
            Save user
          </button>
        </form>
      ) : (
        <p>You can view this user. Updating people requires the users.write permission.</p>
      )}
      {canDelete ? (
        <form action={deleteUser} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={user.id} />
          <ConfirmButton label="Delete user" message={`Delete ${user.name}? Their accounts must be reassigned first.`} />
        </form>
      ) : (
        <p className="fm-muted">Staff cannot delete users. An admin can, after accounts are reassigned.</p>
      )}
    </section>
  );
}
