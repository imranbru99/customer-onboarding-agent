"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3eadc", color: "#0f3d3e", padding: "2rem" }}>
        <h1>Firstmile hit a problem while rendering.</h1>
        <p>Reload the page. Nothing was emailed.</p>
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
