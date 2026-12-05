"use client";

export function ConfirmButton({ label, message, className = "fm-btn-danger" }: { label: string; message: string; className?: string }) {
  return (
    <button
      className={className}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
