import type { Metadata } from "next";

export const metadata: Metadata = { title: "Changelog" };

export default function ChangelogPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Changelog</p>
      <h1>Version 1.0</h1>
      <p>The first public desk ships with one playbook shape, four sample accounts, and the stall watch job.</p>
      <ul className="fm-list">
        <li>Progress percent uses required steps only.</li>
        <li>Stall uses a real UTC date comparison.</li>
        <li>Staff can run the desk and the chart room, and cannot edit roles or delete users.</li>
        <li>CSV export lists company, stage, progress, and the late step names.</li>
        <li>Contact messages, journal posts, stories, plans, and media are edited in the chart room.</li>
      </ul>
    </article>
  );
}
