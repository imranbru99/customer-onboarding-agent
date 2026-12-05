import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePerm("audit.read");
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <section>
      <PageHead kicker="Audit" title="What changed" lede="Sign-ins, step updates, role saves, and stall scans land here. The log is local." />
      <div className="fm-table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Record</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user?.name || "system"}</td>
                <td>{row.action}</td>
                <td>
                  {row.entityType} {row.entityId ? row.entityId.slice(0, 8) : ""}
                </td>
                <td>{row.meta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
