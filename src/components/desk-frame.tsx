import Link from "next/link";
import { headers } from "next/headers";
import { logout } from "@/server/auth-actions";
import { hasPerm, type SessionUser } from "@/lib/access";
import { MileMark } from "./mile-mark";
import { ApplyTheme } from "./theme";

const LINKS = [
  ["/desk", "Lane"],
  ["/desk/accounts", "Accounts"],
  ["/desk/playbooks", "Playbooks"],
  ["/desk/watch", "Stall watch"],
  ["/desk/lane", "Due dates"],
  ["/desk/reports", "Progress"],
  ["/desk/notifications", "Notices"],
  ["/desk/export", "CSV"],
  ["/desk/profile", "Profile"],
];

export async function DeskFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = (await headers()).get("x-pathname") || "";
  return (
    <div className="fm-shell">
      <ApplyTheme theme={user.theme} />
      <aside className="fm-side">
        <Link className="fm-brand" href="/desk">
          <MileMark />
          <span>
            <strong>Firstmile</strong>
            <span>CSM desk</span>
          </span>
        </Link>
        <p style={{ padding: "0.8rem 0.55rem 0", margin: 0 }}>
          {user.name}
          <br />
          <span style={{ opacity: 0.75 }}>{user.role.name}</span>
        </p>
        <nav aria-label="Desk">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {hasPerm(user, "admin.enter") ? <Link href="/admin">Chart room</Link> : null}
          <Link href="/">Public site</Link>
        </nav>
        <form action={logout} style={{ marginTop: "1rem" }}>
          <button className="fm-btn-sand" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="fm-main">{children}</div>
    </div>
  );
}
