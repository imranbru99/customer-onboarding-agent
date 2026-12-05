import type { Metadata } from "next";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">How the percent is earned</p>
      <h1>Required steps over required steps.</h1>
      <p>
        Each account copies an ordered playbook. A step is required or optional. Status is to do, in motion, done, or
        blocked. The progress percent is the number of required steps marked done, divided by the number of required
        steps, rounded to the nearest whole number.
      </p>
      <h2>A worked lane</h2>
      <p>
        Kickoff is done. Access is done. Training is in motion. Go-live is still to do. The thirty-day review is
        optional and open. Required done is 2. Required total is 4. Progress is 50%. The current stage is training,
        because that is the first required step that is not done.
      </p>
      <h2>What does not move the number</h2>
      <ul className="fm-list">
        <li>Notes, sponsor names, and the start date.</li>
        <li>An optional step, whether it is done or not.</li>
        <li>A step that is blocked. Blocked is not done.</li>
      </ul>
      <p>If a playbook has no required steps, progress is 100%. There is nothing left that the rule demands.</p>
    </article>
  );
}
