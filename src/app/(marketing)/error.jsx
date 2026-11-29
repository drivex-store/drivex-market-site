"use client";

// Custom marketing error boundary (recommended, not an original-source claim).
export default function MarketingError({ error, reset }) {
  return (
    <main role="alert" style={{ padding: 24 }}>
      <h1>Marketing page unavailable</h1>
      <button type="button" onClick={() => reset()}>Try again</button>
    </main>
  );
}
