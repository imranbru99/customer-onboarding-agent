import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePerm("admin.enter");
  const flash = await readFlash(searchParams);
  const users = await prisma.user.findMany({ orderBy: { name: "asc" }, include: { role: true, _count: { select: { ownedAccounts: true } } } });
  return (
    <section>
      <PageHead kicker="Users" title="People on the desk" lede="Staff can update a user. Only an admin can delete one.">
        {hasPerm(actor, "users.write") ? (
          <Link className="fm-btn" href="/admin/users/new">
            New user
          </Link>
        ) : null}
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Accounts</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user._count.ownedAccounts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
