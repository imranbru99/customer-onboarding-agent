import { CONTACT_STATUSES, CONTACT_TOPICS, STEP_STATUSES, THEMES, type StepStatus } from "./constants";

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

export function text(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function checked(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

export function requireText(value: string, label: string, min: number, max: number): Parsed<string> {
  if (value.length < min) return { ok: false, error: `${label} must be at least ${min} characters.` };
  if (value.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  return { ok: true, value };
}

export function optionalText(value: string, label: string, max: number): Parsed<string> {
  if (value.length > max) return { ok: false, error: `${label} must be ${max} characters or fewer.` };
  return { ok: true, value };
}

export function parseEmail(value: string): Parsed<string> {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, value: email };
}

export function optionalEmail(value: string): Parsed<string> {
  if (!value) return { ok: true, value: "" };
  return parseEmail(value);
}

export function parsePassword(value: string): Parsed<string> {
  if (value.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  if (value.length > 72) return { ok: false, error: "Password must be 72 characters or fewer." };
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return { ok: false, error: "Password must include a letter and a number." };
  }
  return { ok: true, value };
}

export function parseDateOnly(value: string, label = "Date"): Parsed<Date> {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return { ok: false, error: `Enter a valid ${label.toLowerCase()}.` };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return { ok: false, error: `Enter a valid ${label.toLowerCase()}.` };
  }
  return { ok: true, value: date };
}

export function parseOptionalDate(value: string): Parsed<Date | null> {
  if (!value) return { ok: true, value: null };
  return parseDateOnly(value);
}

export function parseWhole(value: string, label: string, min: number, max: number): Parsed<number> {
  if (!/^-?\d+$/.test(value)) return { ok: false, error: `${label} must be a whole number.` };
  const number = Number(value);
  if (number < min || number > max) return { ok: false, error: `${label} must be between ${min} and ${max}.` };
  return { ok: true, value: number };
}

export function parseMoney(value: string): Parsed<number> {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return { ok: false, error: "Enter a price such as 0 or 89.00." };
  }
  const cents = Math.round(Number(value) * 100);
  if (cents < 0 || cents > 10_000_000) return { ok: false, error: "That price is out of range." };
  return { ok: true, value: cents };
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], label: string): Parsed<T> {
  if ((allowed as readonly string[]).includes(value)) return { ok: true, value: value as T };
  return { ok: false, error: `Choose a valid ${label}.` };
}

export function parseStatus(value: string): Parsed<StepStatus> {
  return oneOf(value, STEP_STATUSES, "status");
}

export function parseTopic(value: string) {
  return oneOf(value, CONTACT_TOPICS.map((topic) => topic.value), "topic");
}

export function parseContactStatus(value: string) {
  return oneOf(value, CONTACT_STATUSES, "status");
}

export function parseTheme(value: string) {
  return oneOf(value, THEMES, "theme");
}

export function safeNext(value: string | null | undefined) {
  if (!value) return "/desk";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/desk";
  }
  return value;
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "item";
}

export function stationKey(value: string): Parsed<string> {
  const key = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "").slice(0, 24);
  if (key.length < 3) return { ok: false, error: "Station key must be at least 3 letters." };
  return { ok: true, value: key };
}
