import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { MileMark } from "./mile-mark";
import type { SessionUser } from "@/lib/access";

const LINKS = [
  ["/method", "Method"],
  ["/stations", "Stations"],
  ["/industries", "Industries"],
  ["/pricing", "Pricing"],
  ["/stories", "Stories"],
  ["/blog", "Journal"],
];

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="fm-top">
      <div className="fm-wrap fm-top-row">
        <Link className="fm-brand" href="/">
          <MileMark />
          <span>
            <strong>Firstmile</strong>
            <span>Onboarding desk</span>
          </span>
        </Link>
        <nav className="fm-nav fm-nav-links" aria-label="Primary">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          {user ? (
            <Link className="fm-btn" href="/desk">
              Open desk
            </Link>
          ) : (
            <Link className="fm-btn" href="/login">
              Sign in
            </Link>
          )}
        </nav>
        <details className="fm-nav-drawer">
          <summary>Menu</summary>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link href={user ? "/desk" : "/login"}>{user ? "Open desk" : "Sign in"}</Link>
        </details>
      </div>
      <div className="fm-wrap fm-ruler" aria-hidden="true">
        <span>01 Kickoff</span>
        <span>02 Access</span>
        <span>03 Training</span>
        <span>04 Go-live</span>
      </div>
    </header>
  );
}

export function SiteFooter({ user }: { user: SessionUser | null }) {
  return (
    <footer className="fm-footer">
      <div className="fm-wrap fm-footer-grid">
        <div>
          <MileMark />
          <p>Firstmile keeps customer onboarding in order. Notices stay on the desk. No outbound email.</p>
        </div>
        <div>
          <strong>Desk</strong>
          <p>
            <Link href="/watch">Stall rule</Link>
            <br />
            <Link href="/security">Security</Link>
            <br />
            <Link href="/faq">Questions</Link>
            <br />
            <Link href="/contact">Contact</Link>
          </p>
        </div>
        <div>
          <strong>Imran Ahmed</strong>
          <p>
            <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
            <br />
            <a href="https://github.com/imranbru99">github.com/imranbru99</a>
          </p>
          {user ? (
            <form action={logout}>
              <button className="fm-btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/register">Create a sponsor login</Link>
          )}
        </div>
      </div>
    </footer>
  );
}
