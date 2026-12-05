import { loadAccounts } from "@/lib/accounts";
import { toCsv } from "@/lib/csv";
import { stageLabel } from "@/lib/constants";
import { formatDay } from "@/lib/format";
import { requirePerm } from "@/lib/session";

export async function GET() {
  await requirePerm("desk.enter");
  const accounts = await loadAccounts();
  const csv = toCsv(
    ["Company", "Sponsor", "Sponsor email", "Owner", "Playbook", "Stage", "Progress percent", "Required done", "Required total", "Stalled", "Watch flagged", "Started", "Late steps"],
    accounts.map((account) => [
      account.company,
      account.sponsor,
      account.sponsorEmail,
      account.owner.name,
      account.playbook.name,
      stageLabel(account.stage),
      account.progress,
      account.done,
      account.total,
      account.stalled ? "yes" : "no",
      account.stallFlagged ? "yes" : "no",
      formatDay(account.startedOn),
      account.late.map((step) => step.title).join("; "),
    ]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="firstmile-accounts.csv"',
    },
  });
}
