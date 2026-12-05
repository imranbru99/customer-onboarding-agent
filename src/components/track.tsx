import Link from "next/link";
import { stageLabel, statusLabel } from "@/lib/constants";
import { ProgressRibbon, StagePill } from "./ui";

type Bead = {
  id: string;
  title: string;
  status: string;
  required: boolean;
  stalled: boolean;
  sortOrder: number;
};

export function AccountTrack({
  href,
  company,
  sponsor,
  progress,
  done,
  total,
  stage,
  stalled,
  steps,
}: {
  href: string;
  company: string;
  sponsor: string;
  progress: number;
  done: number;
  total: number;
  stage: string;
  stalled: boolean;
  steps: Bead[];
}) {
  return (
    <article className="fm-track">
      <div className="fm-track-head">
        <div>
          <Link href={href}>
            <strong>{company}</strong>
          </Link>
          <div className="fm-muted">
            {sponsor} · {stageLabel(stage)} · {done} of {total} required
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <StagePill stage={stage} stalled={stalled} />
          <div>{progress}%</div>
        </div>
      </div>
      <ProgressRibbon progress={progress} />
      <div className="fm-beads">
        {steps.map((step, index) => (
          <div key={step.id} className={`fm-bead ${step.status}${step.stalled ? " late" : ""}`}>
            <strong>
              {String(index + 1).padStart(2, "0")} {step.required ? "" : "·"}
            </strong>
            {step.title}
            <span className="fm-muted"> {statusLabel(step.status)}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
