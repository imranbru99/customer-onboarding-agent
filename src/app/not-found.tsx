import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="fm-wrap fm-page">
      <p className="fm-kicker">Missing mile</p>
      <h1>That page is not on the route.</h1>
      <p>The desk, the journal, and the public stations are still here.</p>
      <p>
        <Link className="fm-btn" href="/">
          Back to Firstmile
        </Link>
      </p>
    </main>
  );
}
