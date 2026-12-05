import { prisma } from "./prisma";
import { writeAudit } from "./audit";
import { isStallWatchEnabled } from "./settings";
import { isStepStalled, startOfUtcDay } from "./progress";

export async function runOnboardStall(actorId?: string | null) {
  const enabled = await isStallWatchEnabled();
  const today = startOfUtcDay(new Date());
  const day = today.toISOString().slice(0, 10);

  if (!enabled) {
    return {
      message: `Skipped. stallWatchEnabled is off. No accounts were flagged on ${day}.`,
      stalled: 0,
      scanned: 0,
    };
  }

  const accounts = await prisma.account.findMany({
    include: { steps: true, owner: true },
    orderBy: { company: "asc" },
  });

  let stalled = 0;
  const notes: string[] = [];

  for (const account of accounts) {
    const late = account.steps.filter((step) => isStepStalled(step, today));
    const isStalled = late.length > 0;
    if (isStalled) {
      stalled += 1;
      notes.push(`${account.company}: ${late.map((step) => step.title).join(", ")}`);
    }

    if (account.stallFlagged !== isStalled) {
      await prisma.account.update({
        where: { id: account.id },
        data: { stallFlagged: isStalled },
      });
    }

    if (!isStalled || !account.ownerId) continue;

    const title = `${account.company} is stalled`;
    const body = `A required step is older than its due date: ${late.map((step) => step.title).join(", ")}. Compared with ${day} UTC.`;
    const existing = await prisma.notification.findFirst({
      where: { userId: account.ownerId, title, read: false },
    });
    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: account.ownerId,
          title,
          body,
          href: `/desk/accounts/${account.id}`,
        },
      });
    }
  }

  await writeAudit({
    userId: actorId,
    action: "job.stall_scan",
    entityType: "Account",
    meta: { stalled, scanned: accounts.length, day },
  });

  const message =
    stalled === 0
      ? `No stalled accounts. Checked ${accounts.length} account(s) against due dates before ${day} UTC.`
      : `Flagged ${stalled} of ${accounts.length} account(s). Due dates before ${day} UTC. ${notes.join(" | ")}`;

  return { message, stalled, scanned: accounts.length };
}
