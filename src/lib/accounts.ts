import { prisma } from "./prisma";
import { summarizeAccount, type StepShape } from "./progress";

const accountInclude = {
  steps: true,
  owner: { select: { id: true, name: true, email: true } },
  playbook: { select: { id: true, name: true, slug: true } },
} as const;

export async function loadAccounts(now = new Date()) {
  const rows = await prisma.account.findMany({
    include: accountInclude,
    orderBy: { company: "asc" },
  });
  return rows.map((row) => summarizeAccount(toShape(row), now));
}

export async function loadAccount(id: string, now = new Date()) {
  const row = await prisma.account.findUnique({ where: { id }, include: accountInclude });
  if (!row) return null;
  return summarizeAccount(toShape(row), now);
}

function toShape<T extends { steps: StepShape[] }>(row: T) {
  return row;
}

export async function stageCounts(now = new Date()) {
  const accounts = await loadAccounts(now);
  const counts = new Map<string, number>();
  for (const account of accounts) {
    counts.set(account.stage, (counts.get(account.stage) || 0) + 1);
  }
  const stalled = accounts.filter((account) => account.stalled).length;
  const flagged = accounts.filter((account) => account.stallFlagged).length;
  const average =
    accounts.length === 0 ? 0 : Math.round(accounts.reduce((sum, account) => sum + account.progress, 0) / accounts.length);
  return { accounts, counts, stalled, flagged, average };
}
