"use server";

import { prisma } from "@/lib/prisma";
import { requirePerm } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { addUtcDays } from "@/lib/progress";
import {
  optionalEmail,
  optionalText,
  parseDateOnly,
  parseOptionalDate,
  parseStatus,
  parseWhole,
  requireText,
  stationKey,
  text,
} from "@/lib/validators";

export async function createAccount(formData: FormData) {
  const user = await requirePerm("accounts.write");
  const company = requireText(text(formData.get("company")), "Company", 2, 120);
  const sponsor = requireText(text(formData.get("sponsor")), "Sponsor", 2, 120);
  const sponsorEmail = optionalEmail(text(formData.get("sponsorEmail")));
  const notes = optionalText(text(formData.get("notes")), "Notes", 4000);
  const started = parseDateOnly(text(formData.get("startedOn")), "Start date");
  const playbookId = text(formData.get("playbookId"));
  if (!company.ok) go("/desk/accounts/new", "error", company.error);
  if (!sponsor.ok) go("/desk/accounts/new", "error", sponsor.error);
  if (!sponsorEmail.ok) go("/desk/accounts/new", "error", sponsorEmail.error);
  if (!notes.ok) go("/desk/accounts/new", "error", notes.error);
  if (!started.ok) go("/desk/accounts/new", "error", started.error);

  let ownerId = text(formData.get("ownerId")) || user.id;
  if (!user.role.permissions.some((row) => row.permission.key === "users.write")) ownerId = user.id;
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner) go("/desk/accounts/new", "error", "Choose a customer owner.");

  const playbook = await prisma.playbook.findUnique({
    where: { id: playbookId },
    include: { steps: { orderBy: { sortOrder: "asc" } } },
  });
  if (!playbook) go("/desk/accounts/new", "error", "Choose a playbook.");

  const account = await prisma.account.create({
    data: {
      company: company.value,
      sponsor: sponsor.value,
      sponsorEmail: sponsorEmail.value,
      notes: notes.value,
      startedOn: started.value,
      ownerId: owner.id,
      playbookId: playbook.id,
      steps: {
        create: playbook.steps.map((step) => ({
          playbookStepId: step.id,
          title: step.title,
          stationKey: step.stationKey,
          detail: step.detail,
          sortOrder: step.sortOrder,
          required: step.required,
          status: "todo",
          dueOn: addUtcDays(started.value, step.dueOffsetDays),
        })),
      },
    },
  });

  await writeAudit({
    userId: user.id,
    action: "account.create",
    entityType: "Account",
    entityId: account.id,
    meta: { company: account.company, playbook: playbook.slug },
  });
  go(`/desk/accounts/${account.id}`, "notice", `${account.company} is on the lane with ${playbook.steps.length} steps.`);
}

export async function updateAccount(formData: FormData) {
  const user = await requirePerm("accounts.write");
  const id = text(formData.get("id"));
  const existing = await prisma.account.findUnique({ where: { id } });
  if (!existing) go("/desk/accounts", "error", "That account is no longer on the desk.");

  const company = requireText(text(formData.get("company")), "Company", 2, 120);
  const sponsor = requireText(text(formData.get("sponsor")), "Sponsor", 2, 120);
  const sponsorEmail = optionalEmail(text(formData.get("sponsorEmail")));
  const notes = optionalText(text(formData.get("notes")), "Notes", 4000);
  const started = parseDateOnly(text(formData.get("startedOn")), "Start date");
  const back = `/desk/accounts/${id}/edit`;
  if (!company.ok) go(back, "error", company.error);
  if (!sponsor.ok) go(back, "error", sponsor.error);
  if (!sponsorEmail.ok) go(back, "error", sponsorEmail.error);
  if (!notes.ok) go(back, "error", notes.error);
  if (!started.ok) go(back, "error", started.error);

  let ownerId = text(formData.get("ownerId")) || existing.ownerId;
  if (!user.role.permissions.some((row) => row.permission.key === "users.write")) ownerId = existing.ownerId;
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner) go(back, "error", "Choose a customer owner.");

  const playbookId = text(formData.get("playbookId")) || existing.playbookId;
  const playbook = await prisma.playbook.findUnique({ where: { id: playbookId } });
  if (!playbook) go(back, "error", "Choose a playbook.");

  await prisma.account.update({
    where: { id },
    data: {
      company: company.value,
      sponsor: sponsor.value,
      sponsorEmail: sponsorEmail.value,
      notes: notes.value,
      startedOn: started.value,
      ownerId: owner.id,
      playbookId: playbook.id,
    },
  });
  await writeAudit({
    userId: user.id,
    action: "account.update",
    entityType: "Account",
    entityId: id,
    meta: { company: company.value },
  });
  go(`/desk/accounts/${id}`, "notice", "Account details saved. Copied steps were left as they are.");
}

export async function deleteAccount(formData: FormData) {
  const user = await requirePerm("accounts.delete");
  const id = text(formData.get("id"));
  const existing = await prisma.account.findUnique({ where: { id } });
  if (!existing) go("/desk/accounts", "error", "That account is already gone.");
  await prisma.account.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "account.delete",
    entityType: "Account",
    entityId: id,
    meta: { company: existing.company },
  });
  go("/desk/accounts", "notice", `${existing.company} was removed from the desk.`);
}

export async function updateAccountStep(formData: FormData) {
  const user = await requirePerm("accounts.write");
  const id = text(formData.get("id"));
  const step = await prisma.accountStep.findUnique({ where: { id } });
  if (!step) go("/desk/accounts", "error", "That step is no longer on the account.");
  const back = `/desk/accounts/${step.accountId}`;
  const status = parseStatus(text(formData.get("status")));
  const due = parseOptionalDate(text(formData.get("dueOn")));
  const note = optionalText(text(formData.get("note")), "Note", 2000);
  if (!status.ok) go(back, "error", status.error);
  if (!due.ok) go(back, "error", due.error);
  if (!note.ok) go(back, "error", note.error);

  const doneAt = status.value === "done" ? step.doneAt || new Date() : null;
  await prisma.accountStep.update({
    where: { id },
    data: { status: status.value, dueOn: due.value, note: note.value, doneAt },
  });
  await writeAudit({
    userId: user.id,
    action: "account.step",
    entityType: "AccountStep",
    entityId: id,
    meta: { status: status.value, accountId: step.accountId, title: step.title },
  });
  go(back, "notice", `${step.title} is now ${status.value}.`);
}

export async function addAccountStep(formData: FormData) {
  const user = await requirePerm("accounts.write");
  const accountId = text(formData.get("accountId"));
  const account = await prisma.account.findUnique({ where: { id: accountId } });
  if (!account) go("/desk/accounts", "error", "That account is no longer on the desk.");
  const back = `/desk/accounts/${accountId}`;
  const title = requireText(text(formData.get("title")), "Step title", 2, 140);
  const key = stationKey(text(formData.get("stationKey")));
  const detail = optionalText(text(formData.get("detail")), "Detail", 2000);
  const sort = parseWhole(text(formData.get("sortOrder")) || "10", "Order", 0, 100);
  const due = parseOptionalDate(text(formData.get("dueOn")));
  if (!title.ok) go(back, "error", title.error);
  if (!key.ok) go(back, "error", key.error);
  if (!detail.ok) go(back, "error", detail.error);
  if (!sort.ok) go(back, "error", sort.error);
  if (!due.ok) go(back, "error", due.error);

  const created = await prisma.accountStep.create({
    data: {
      accountId,
      title: title.value,
      stationKey: key.value,
      detail: detail.value,
      sortOrder: sort.value,
      required: formData.get("required") === "on",
      status: "todo",
      dueOn: due.value,
    },
  });
  await writeAudit({
    userId: user.id,
    action: "account.step_add",
    entityType: "AccountStep",
    entityId: created.id,
    meta: { accountId, title: title.value },
  });
  go(back, "notice", `${title.value} was added to this account only.`);
}
