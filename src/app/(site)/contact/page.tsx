import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field } from "@/components/ui";
import { CONTACT_TOPICS } from "@/lib/constants";
import { readFlash } from "@/lib/query";
import { submitContact } from "@/server/contact-actions";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const flash = await readFlash(searchParams);
  return (
    <section className="fm-wrap fm-page fm-grid-2">
      <div>
        <p className="fm-kicker">Write the desk</p>
        <h1>Leave a message here.</h1>
        <p>
          The form stores a contact record for the customer team. Firstmile does not email you back. If you need a
          person, write Imran Ahmed at <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
        </p>
        <Flash notice={flash.notice} error={flash.error} />
        <form action={submitContact} className="fm-card">
          <Field label="Name">
            <input className="fm-input" name="name" required minLength={2} maxLength={80} />
          </Field>
          <Field label="Email">
            <input className="fm-input" name="email" type="email" required />
          </Field>
          <Field label="Company">
            <input className="fm-input" name="company" maxLength={120} />
          </Field>
          <Field label="Topic">
            <select className="fm-select" name="topic" defaultValue="playbook">
              {CONTACT_TOPICS.map((topic) => (
                <option key={topic.value} value={topic.value}>
                  {topic.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Message">
            <textarea className="fm-textarea" name="message" required minLength={12} maxLength={4000} />
          </Field>
          <label className="fm-honeypot" aria-hidden="true">
            Website
            <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
          </label>
          <button className="fm-btn" type="submit">
            Save message
          </button>
        </form>
      </div>
      <aside className="fm-card-mint">
        <h2>What happens next</h2>
        <p>A teammate with content access marks the message as reading or closed. They can assign it to a user on this desk.</p>
        <p>There is no autoresponder and no sequence.</p>
      </aside>
    </section>
  );
}
