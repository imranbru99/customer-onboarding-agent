export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (!notice && !error) return null;
  return (
    <div className={error ? "fm-flash bad" : "fm-flash good"} role="status">
      {error || notice}
    </div>
  );
}
