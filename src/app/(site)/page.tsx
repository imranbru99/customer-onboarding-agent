import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { readFlash } from "@/lib/query";

export const metadata: Metadata = { title: "The first mile, in order" };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const flash = await readFlash(searchParams);
  return (
    <>
      <section className="fm-wrap fm-hero">
        <div>
          <p className="fm-kicker">Customer onboarding desk</p>
          <h1>The first mile, in order.</h1>
          <p className="fm-lede">
            A company runs each new account through a playbook: kickoff, access, training, then go-live. Progress is the
            share of required steps that are done. If a required step is older than its due date, the account stalls.
            Notices stay on the desk. Firstmile never sends email.
          </p>
          <div className="fm-actions">
            <Link className="fm-btn" href="/start">
              Open an account
            </Link>
            <Link className="fm-btn-sand" href="/method">
              See the math
            </Link>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <Flash notice={flash.notice} error={flash.error} />
          </div>
        </div>
        <ol className="fm-station-list">
          {[
            ["01", "Kickoff", "Sponsor, success measure, and the first working session."],
            ["02", "Access", "Sandbox, permissions, and the people who can sign in."],
            ["03", "Training", "The operators who will use the product after launch."],
            ["04", "Go-live", "Cutover checklist and the first real transaction."],
          ].map(([num, title, body]) => (
            <li className="fm-station" key={num}>
              <span className="fm-num">{num}</span>
              <div>
                <strong>{title}</strong>
                <div className="fm-muted">{body}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="fm-wrap fm-section fm-grid-3">
        <article className="fm-card-mint">
          <h2>Progress</h2>
          <p>Completed required steps divided by required steps. Optional review work does not inflate the percent.</p>
          <p>Two of four required steps done is 50%, even if a later optional step is still open.</p>
        </article>
        <article className="fm-card">
          <h2>Stall</h2>
          <p>A required step whose due date is before today&apos;s UTC date, and whose status is not done, stalls the account.</p>
          <p>Blocked, in motion, and to do all count. Done does not, even if it finished late.</p>
        </article>
        <article className="fm-card-teal">
          <h2>Watch job</h2>
          <p>ONBOARD_STALL reads those dates when stallWatchEnabled is on and leaves an in-app notice for the owner.</p>
          <p>Turn the flag off and the job skips. The desk still shows the real dates.</p>
        </article>
      </section>
    </>
  );
}
