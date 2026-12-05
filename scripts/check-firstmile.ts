import { loadEnvFile } from "../src/lib/load-env";
import { isStepStalled, progressPercent, currentStage, addUtcDays, startOfUtcDay } from "../src/lib/progress";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

function checkRules() {
  const today = startOfUtcDay(new Date());
  const past = addUtcDays(today, -1);
  const future = addUtcDays(today, 1);
  assert(isStepStalled({ required: true, status: "todo", dueOn: past }), "past required step should stall");
  assert(isStepStalled({ required: true, status: "blocked", dueOn: past }), "blocked past-due step should stall");
  assert(!isStepStalled({ required: true, status: "done", dueOn: past }), "done step should not stall");
  assert(!isStepStalled({ required: false, status: "todo", dueOn: past }), "optional step should not stall");
  assert(!isStepStalled({ required: true, status: "doing", dueOn: future }), "future step should not stall");
  assert(!isStepStalled({ required: true, status: "doing", dueOn: today }), "due today should not stall yet");
  assert(
    progressPercent([
      { required: true, status: "done" },
      { required: true, status: "todo" },
      { required: false, status: "todo" },
    ]) === 50,
    "progress ignores optional steps",
  );
  assert(progressPercent([]) === 100, "no steps means nothing required remains");
  const stage = currentStage([
    { required: true, status: "done", dueOn: past, stationKey: "kickoff", sortOrder: 1 },
    { required: true, status: "doing", dueOn: future, stationKey: "access", sortOrder: 2 },
  ]);
  assert(stage === "access", "stage is the first open required station");
}

async function checkSeed() {
  loadEnvFile();
  const { prisma } = await import("../src/lib/prisma");
  const { loadAccounts } = await import("../src/lib/accounts");
  try {
    const accounts = await loadAccounts();
    assert(accounts.length === 4, `expected 4 accounts, found ${accounts.length}`);
    const stalled = accounts.filter((account) => account.stalled);
    assert(stalled.length === 1, `expected 1 stalled account, found ${stalled.length}`);
    assert(stalled[0]?.company === "Lumen Freight", "Lumen Freight should be the stalled account");
    const stages = new Set(accounts.map((account) => account.stage));
    for (const stage of ["kickoff", "access", "training", "golive"]) {
      assert(stages.has(stage), `missing stage ${stage}`);
    }
    const users = await prisma.user.findMany({ select: { email: true } });
    for (const email of ["admin@firstmile.test", "staff@firstmile.test", "user@firstmile.test"]) {
      assert(users.some((user) => user.email === email), `missing ${email}`);
    }
    const watch = await prisma.setting.findUnique({ where: { key: "stallWatchEnabled" } });
    assert(watch?.value === "true", "stallWatchEnabled should start on");
    const playbooks = await prisma.playbook.count();
    assert(playbooks === 1, "expected one playbook");
    console.log("Firstmile checks passed.");
    console.log(
      accounts
        .map((account) => `${account.company} ${account.stage} ${account.progress}% stalled=${account.stalled}`)
        .join("\n"),
    );
  } finally {
    await prisma.$disconnect();
  }
}

checkRules();
checkSeed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
