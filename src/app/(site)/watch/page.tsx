import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Stall rule" };

export default function WatchPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Stall rule</p>
      <h1>Older than the due date, and still required.</h1>
      <p>
        Compare the step&apos;s due date with the start of today in UTC. If the due date is earlier, the step is required,
        and the status is anything other than done, the account is stalled. A step due today waits until tomorrow.
      </p>
      <p>
        The setting stallWatchEnabled gates the ONBOARD_STALL job. When the flag is on, the job writes the watch flag on
        each account and leaves an unread notice for the owner if one is not already open. When the flag is off, the
        job returns without flagging anyone.
      </p>
      <p>
        The CSM desk and the chart room always recompute the stall from the dates, so a skipped job cannot hide a late
        kickoff.
      </p>
      <p>
        <Link className="fm-btn" href="/login">
          Review the lanes
        </Link>
      </p>
    </article>
  );
}
