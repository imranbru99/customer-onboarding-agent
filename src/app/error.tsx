"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="fm-wrap fm-page">
      <p className="fm-kicker">Desk interruption</p>
      <h1>This page could not finish loading.</h1>
      <p>{error.message || "Try the page again. Your accounts are still stored locally."}</p>
      <button className="fm-btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
