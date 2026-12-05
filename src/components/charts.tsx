import { CHART_STAGES, stageLabel } from "@/lib/constants";

export function StageChart({ counts, stalled, flagged }: { counts: Map<string, number>; stalled: number; flagged: number }) {
  const rows = CHART_STAGES.map((key) => ({ key, label: stageLabel(key), count: counts.get(key) || 0 }));
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <div className="fm-grid-2">
      <section className="fm-card">
        <p className="fm-kicker">Accounts by stage</p>
        <h2>Where the lanes sit</h2>
        <p className="fm-muted">Stage is the first required step that is not done. Live means every required step is done.</p>
        <div className="fm-chart">
          {rows.map((row) => (
            <div className="fm-chart-row" key={row.key}>
              <span>{row.label}</span>
              <div className="fm-chart-track" aria-hidden="true">
                <span style={{ width: `${(row.count / max) * 100}%` }} />
              </div>
              <strong>{row.count}</strong>
            </div>
          ))}
        </div>
      </section>
      <section className="fm-card-teal">
        <p className="fm-kicker">Stalled count</p>
        <p className="fm-stall-count">{stalled}</p>
        <p>
          Accounts with a required step older than its due date. The count is calculated from today&apos;s UTC date, not from a
          stored guess.
        </p>
        <p>Watch flag on file: {flagged}. The ONBOARD_STALL job writes that flag only while stallWatchEnabled is on.</p>
      </section>
    </div>
  );
}
