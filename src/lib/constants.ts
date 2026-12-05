export const APP_NAME = "Firstmile";
export const APP_TAGLINE = "Customer onboarding playbooks, in order";

export const STEP_STATUSES = ["todo", "doing", "done", "blocked"] as const;
export type StepStatus = (typeof STEP_STATUSES)[number];

export const STATUS_LABELS: Record<StepStatus, string> = {
  todo: "To do",
  doing: "In motion",
  done: "Done",
  blocked: "Blocked",
};

export const STATIONS = ["kickoff", "access", "training", "golive", "review"] as const;

export const STAGE_LABELS: Record<string, string> = {
  kickoff: "Kickoff",
  access: "Access",
  training: "Training",
  golive: "Go-live",
  review: "Review",
  complete: "Live",
};

export const CHART_STAGES = ["kickoff", "access", "training", "golive", "complete"] as const;

export const CONTACT_TOPICS = [
  { value: "playbook", label: "Playbook design" },
  { value: "desk", label: "CSM desk" },
  { value: "stall", label: "Stall watch" },
  { value: "billing", label: "Plans" },
  { value: "other", label: "Something else" },
] as const;

export const CONTACT_STATUSES = ["new", "reading", "closed"] as const;

export const THEMES = ["system", "light", "dark"] as const;

export const TIMEZONES = ["UTC", "America/New_York", "Europe/London", "Asia/Dhaka"] as const;

export function stageLabel(key: string) {
  return STAGE_LABELS[key] || key.replace(/^\w/, (letter) => letter.toUpperCase());
}

export function statusLabel(status: string) {
  return STATUS_LABELS[status as StepStatus] || status;
}
