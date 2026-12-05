import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="fm-wrap fm-page fm-narrow fm-prose">
      <p className="fm-kicker">Terms</p>
      <h1>Use the desk as a record, not as a promise to the customer.</h1>
      <p>Firstmile shows progress and stalls from the steps you enter. A green percent does not mean the customer signed a contract, and a stall does not send a legal notice. The customer team decides what to do with a late step.</p>
      <p>Plans listed on the pricing page describe the intended desk. This local build does not charge a card. Do not put secrets in step notes that you would not keep in the database file.</p>
      <p>The journal is written for customer teams using the product. Quote it with the author name attached. The software is provided as installed, and due-date math uses UTC calendar days.</p>
    </article>
  );
}
