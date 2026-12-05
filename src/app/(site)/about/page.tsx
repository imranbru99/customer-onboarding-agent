import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">About Firstmile</p>
      <h1>A desk for the weeks before a customer is live.</h1>
      <p>
        Firstmile is the operating record for a customer team. Playbooks hold the ordered steps. Accounts hold the
        copy of those steps, with a status, a due date, and a done time. The chart room shows how many accounts sit in
        each stage and how many are stalled today.
      </p>
      <p>
        It is a local application. Accounts, notices, and the audit log live in a SQLite file on the machine that runs
        it. There is no mail transport and no outside model call.
      </p>
      <h2>Contact</h2>
      <p>
        Imran Ahmed
        <br />
        <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
        <br />
        <a href="https://github.com/imranbru99">https://github.com/imranbru99</a>
      </p>
    </article>
  );
}
