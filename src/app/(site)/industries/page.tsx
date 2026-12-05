import type { Metadata } from "next";

export const metadata: Metadata = { title: "Industries" };

const ROWS = [
  ["B2B software", "Kickoff is a success metric. Access waits on the customer security review. Training is the admin, not the executive sponsor."],
  ["Clinics", "Access is the stall. A new user cannot see a schedule until the privacy officer grants the role. Training follows the grant, never the other way around."],
  ["Freight desks", "Go-live is a live shipment, not a slide. Training is the dispatcher who will enter the first bill of lading."],
  ["Field service", "The playbook is the same four stations. The sponsor is the operations lead, and the due dates sit on the crew's calendar, not on a slide deck."],
];

export default function IndustriesPage() {
  return (
    <section className="fm-wrap fm-page">
      <p className="fm-kicker">Same four stations</p>
      <h1>The work changes. The order does not.</h1>
      <div className="fm-grid-2" style={{ marginTop: "1rem" }}>
        {ROWS.map(([title, body]) => (
          <article className="fm-card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
