import Link from "next/link";
import { headers } from "next/headers";
import { hasPerm, type SessionUser } from "@/lib/access";
import { MileMark } from "./mile-mark";
import { ApplyTheme } from "./theme";

const LINKS = [
  ["/admin", "Charts"],
  ["/admin/accounts", "Accounts"],
  ["/admin/users", "Users"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/audit", "Audit"],
  ["/admin/jobs", "Jobs"],
  ["/admin/settings", "Settings"],
  ["/admin/notifications", "Notices"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Stories"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
];

export async function AdminFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = (await headers()).get("x-pathname") || "";
  return (
    <div className="fm-shell">
      <ApplyTheme theme={user.theme} />
      <aside className="fm-side fm-admin-side">
        <Link className="fm-brand" href="/admin">
          <MileMark />
          <span>
            <strong>Chart room</strong>
            <span>{user.role.name}</span>
          </span>
        </Link>
        <nav aria-label="Admin">
          {LINKS.map(([href, label]) => {
            if (href === "/admin/audit" && !hasPerm(user, "audit.read")) return null;
            if (href === "/admin/jobs" && !hasPerm(user, "jobs.run")) return null;
            if (href === "/admin/settings" && !hasPerm(user, "settings.write")) return null;
            return (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
                {label}
              </Link>
            );
          })}
          <Link href="/desk">Back to desk</Link>
        </nav>
      </aside>
      <div className="fm-main">{children}</div>
    </div>
  );
}
