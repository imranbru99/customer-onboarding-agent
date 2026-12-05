import type { Metadata } from "next";

export const metadata: Metadata = { title: "Stations" };

const STATIONS = [
  {
    num: "01",
    title: "Kickoff",
    body: "Name the sponsor, the success measure, and the date of the first working session. Kickoff is done when that session has happened and the measure is written on the account.",
  },
  {
    num: "02",
    title: "Access",
    body: "Sandbox, production permission, and single sign-on if the customer uses it. Access is the step that most often slips, because a security review sits between the request and the grant.",
  },
  {
    num: "03",
    title: "Training",
    body: "Train the people who will operate the product, not only the sponsor who bought it. Training is done when those operators have finished the session, not when the invite was sent.",
  },
  {
    num: "04",
    title: "Go-live",
    body: "Cut over with a checklist and one real transaction the customer can point to. Go-live is done when that transaction is recorded, and the account stage becomes live.",
  },
];

export default function StationsPage() {
  return (
    <section className="fm-wrap fm-page">
      <p className="fm-kicker">Four stations</p>
      <h1>The order is the product.</h1>
      <p className="fm-lede">Skipping access to look busy in training is how a go-live date becomes fiction.</p>
      <div className="fm-grid-2" style={{ marginTop: "1.4rem" }}>
        {STATIONS.map((station) => (
          <article className="fm-card" key={station.num}>
            <span className="fm-num">{station.num}</span>
            <h2>{station.title}</h2>
            <p>{station.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
