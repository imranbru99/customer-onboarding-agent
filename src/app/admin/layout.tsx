import { AdminFrame } from "@/components/admin-frame";
import { requirePerm } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePerm("admin.enter");
  return <AdminFrame user={user}>{children}</AdminFrame>;
}
