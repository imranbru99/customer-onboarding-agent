import Link from "next/link";
import { statusLabel, stageLabel } from "@/lib/constants";

export function PageHead({
  kicker,
  title,
  lede,
  children,
}: {
  kicker?: string;
  title: string;
  lede?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="fm-split" style={{ marginBottom: "1.2rem" }}>
      <div>
        {kicker ? <p className="fm-kicker">{kicker}</p> : null}
        <h1>{title}</h1>
        {lede ? <p className="fm-lede">{lede}</p> : null}
      </div>
      {children ? <div className="fm-actions">{children}</div> : null}
    </header>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="fm-field">
      <span className="fm-label">{label}</span>
      {children}
    </label>
  );
}

export function Pill({ kind, children }: { kind?: "late" | "live" | "doing"; children: React.ReactNode }) {
  return <span className={kind ? `fm-pill ${kind}` : "fm-pill"}>{children}</span>;
}

export function StagePill({ stage, stalled }: { stage: string; stalled?: boolean }) {
  if (stalled) return <Pill kind="late">Stalled</Pill>;
  if (stage === "complete") return <Pill kind="live">{stageLabel(stage)}</Pill>;
  return <Pill kind={stage === "training" || stage === "access" ? "doing" : undefined}>{stageLabel(stage)}</Pill>;
}

export function StatusPill({ status }: { status: string }) {
  const kind = status === "done" ? "live" : status === "blocked" ? "late" : status === "doing" ? "doing" : undefined;
  return <Pill kind={kind}>{statusLabel(status)}</Pill>;
}

export function ProgressRibbon({ progress }: { progress: number }) {
  return (
    <div className="fm-progress" aria-hidden="true">
      <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
    </div>
  );
}

export function Empty({ title, body, href, label }: { title: string; body: string; href?: string; label?: string }) {
  return (
    <div className="fm-empty">
      <h2>{title}</h2>
      <p className="fm-muted">{body}</p>
      {href && label ? (
        <p>
          <Link className="fm-btn" href={href}>
            {label}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
