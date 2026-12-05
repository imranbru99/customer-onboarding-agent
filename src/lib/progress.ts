export type StepShape = {
  required: boolean;
  status: string;
  dueOn: Date | null;
  stationKey: string;
  sortOrder: number;
  title?: string;
};

export function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addUtcDays(date: Date, days: number) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function isStepStalled(step: Pick<StepShape, "required" | "status" | "dueOn">, now = new Date()) {
  if (!step.required) return false;
  if (step.status === "done") return false;
  if (!step.dueOn) return false;
  return step.dueOn.getTime() < startOfUtcDay(now).getTime();
}

export function progressPercent(steps: Pick<StepShape, "required" | "status">[]) {
  const required = steps.filter((step) => step.required);
  if (required.length === 0) return 100;
  const done = required.filter((step) => step.status === "done").length;
  return Math.round((done / required.length) * 100);
}

export function requiredCounts(steps: Pick<StepShape, "required" | "status">[]) {
  const required = steps.filter((step) => step.required);
  const done = required.filter((step) => step.status === "done").length;
  return { done, total: required.length, progress: progressPercent(steps) };
}

export function currentStage(steps: StepShape[]) {
  const ordered = [...steps].sort((a, b) => a.sortOrder - b.sortOrder);
  const open = ordered.find((step) => step.required && step.status !== "done");
  if (!open) return "complete";
  return open.stationKey;
}

export function daysPastDue(dueOn: Date, now = new Date()) {
  const diff = startOfUtcDay(now).getTime() - startOfUtcDay(dueOn).getTime();
  return Math.round(diff / 86_400_000);
}

export type DatedStep<T> = T & { stalled: boolean; overdueDays: number };

export type AccountSummary<T extends { steps: StepShape[] }> = Omit<T, "steps"> & {
  steps: DatedStep<T["steps"][number]>[];
  done: number;
  total: number;
  progress: number;
  stage: string;
  stalled: boolean;
  late: DatedStep<T["steps"][number]>[];
};

export function decorateSteps<T extends StepShape>(steps: T[], now = new Date()): DatedStep<T>[] {
  return [...steps]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((step) => ({
      ...step,
      stalled: isStepStalled(step, now),
      overdueDays: step.dueOn ? daysPastDue(step.dueOn, now) : 0,
    }));
}

export function summarizeAccount<T extends { steps: StepShape[] }>(account: T, now = new Date()): AccountSummary<T> {
  const steps = decorateSteps(account.steps, now);
  const counts = requiredCounts(steps);
  const late = steps.filter((step) => step.stalled);
  return {
    ...account,
    steps,
    done: counts.done,
    total: counts.total,
    progress: counts.progress,
    stage: currentStage(steps),
    stalled: late.length > 0,
    late,
  };
}
