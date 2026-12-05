import type { Metadata } from "next";

export const metadata: Metadata = { title: "Questions" };

const ITEMS = [
  ["When is an account stalled?", "When any required step is not done and its due date is before today's UTC date. A step due today is not stalled yet. An optional step never stalls the account."],
  ["Does blocked count as stalled?", "Yes, if the due date has passed. Blocked is not done. The customer team still has to clear it or move the date."],
  ["Who gets the stall notice?", "The account owner, inside Firstmile, and only when the ONBOARD_STALL job runs while stallWatchEnabled is on."],
  ["Can staff edit roles?", "No. Staff can review the role list. Only an admin can change permissions. Staff also cannot delete users."],
  ["Does registration make someone an admin?", "No. A new registration receives the user role and can follow the lanes without editing steps."],
  ["Where is the data?", "In the SQLite database next to this app. Media uploads sit in public/uploads on the same machine."],
];

export default function FaqPage() {
  return (
    <section className="fm-wrap fm-page fm-narrow">
      <p className="fm-kicker">Questions</p>
      <h1>Short answers from the desk rules.</h1>
      <div style={{ display: "grid", gap: "0.8rem", marginTop: "1rem" }}>
        {ITEMS.map(([q, a]) => (
          <article className="fm-card" key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
