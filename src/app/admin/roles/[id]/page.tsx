import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { updateRolePermissions } from "@/server/people-actions";

export const metadata: Metadata = { title: "Edit role" };

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePerm("admin.enter");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true, users: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const canEdit = hasPerm(actor, "roles.write");
  return (
    <section>
      <PageHead kicker={role.key} title={role.name} lede={canEdit ? role.description : "Read only. Staff cannot edit roles."} />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={updateRolePermissions} className="fm-card">
        <input type="hidden" name="id" value={role.id} />
        <Field label="Description">
          <textarea className="fm-textarea" name="description" defaultValue={role.description} disabled={!canEdit} />
        </Field>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="fm-label">Permissions</legend>
          {permissions.map((permission) => (
            <label className="fm-check" key={permission.id} style={{ margin: "0.35rem 0" }}>
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} disabled={!canEdit} />
              <span>
                <strong>{permission.label}</strong> · {permission.key}
                <span className="fm-muted"> — {permission.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {canEdit ? (
          <button className="fm-btn" type="submit">
            Save role
          </button>
        ) : (
          <p>Ask an admin to change this role. Deleting users is also limited to admins.</p>
        )}
      </form>
      <p className="fm-muted">{role.users.length} people currently hold this role.</p>
    </section>
  );
}
