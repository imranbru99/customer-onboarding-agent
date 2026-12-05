import { DeskFrame } from "@/components/desk-frame";
import { requirePerm } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePerm("desk.enter");
  return <DeskFrame user={user}>{children}</DeskFrame>;
}
