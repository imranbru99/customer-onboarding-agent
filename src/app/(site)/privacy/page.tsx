import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Privacy</p>
      <h1>What this desk keeps.</h1>
      <p>Firstmile stores account names, sponsor emails, step notes, user profiles, contact messages, and an audit log. That data lives in the SQLite file for this installation.</p>
      <p>Sponsor email is a label on the account so the customer team knows who to call. It is not used to send mail. The contact form stores the message and stops there.</p>
      <p>Session cookies last seven days. You can sign out from the desk or the public footer. To remove a person, an admin deletes the user after their accounts are reassigned.</p>
      <p>Questions about a copy of this app: Imran Ahmed, me@imrandev.bd.</p>
    </article>
  );
}
