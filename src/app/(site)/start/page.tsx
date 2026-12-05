import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Start an account" };

export default function StartPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Opening a lane</p>
      <h1>Copy the playbook, then work the dates.</h1>
      <ol className="fm-list">
        <li>Sign in as a customer team member. Sponsors can look, and they cannot edit steps.</li>
        <li>Choose the standard first-mile playbook, or write a new one with ordered stations.</li>
        <li>Create the account with a start date. Each template step becomes an account step due that many days later.</li>
        <li>Move status as the work happens. Marking a step done records the time. Moving it back clears that time.</li>
        <li>Run ONBOARD_STALL from the chart room when you want owners notified. The lane already shows the stall.</li>
      </ol>
      <p>
        <Link className="fm-btn" href="/register">
          Create a sponsor login
        </Link>
      </p>
    </article>
  );
}
