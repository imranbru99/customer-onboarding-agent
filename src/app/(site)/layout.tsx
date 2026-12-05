import { SiteFooter, SiteHeader } from "@/components/site-frame";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <>
      <SiteHeader user={user} />
      <main id="main">{children}</main>
      <SiteFooter user={user} />
    </>
  );
}
