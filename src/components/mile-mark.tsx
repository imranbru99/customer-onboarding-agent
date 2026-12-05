export function MileMark({ className = "fm-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#0f3d3e" />
      <path d="M8 32c6-14 8-14 14-4s8 8 14-10" fill="none" stroke="#d8f3dc" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="34" cy="16" r="3" fill="#f3eadc" />
      <circle cx="10" cy="32" r="2" fill="#d8f3dc" />
    </svg>
  );
}
