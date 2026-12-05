import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <section>
      <PageHead kicker="Permissions" title="The keys the desk checks" lede="A page can hide a control. The server action still checks the key." />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Meaning</th>
              <th>Roles</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>
                  <strong>{permission.label}</strong>
                  <div className="fm-muted">{permission.description}</div>
                </td>
                <td>{permission.roles.map((row) => row.role.name).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
