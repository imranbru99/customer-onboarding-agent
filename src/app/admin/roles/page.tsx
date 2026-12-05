import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePerm("admin.enter");
  const flash = await readFlash(searchParams);
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { users: true, permissions: true } } },
  });
  return (
    <section>
      <PageHead
        kicker="Roles"
        title="Who may change the desk"
        lede={hasPerm(actor, "roles.write") ? "You can edit permissions." : "Staff can review roles. Only an admin can change them."}
      />
      <Flash notice={flash.notice} error={flash.error} />
      <div className="fm-grid-3">
        {roles.map((role) => (
          <article className="fm-card" key={role.id}>
            <h2>
              <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
            </h2>
            <p>{role.description}</p>
            <p className="fm-muted">
              {role._count.users} people · {role._count.permissions} permissions
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
