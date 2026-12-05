"use server";

import { prisma } from "@/lib/prisma";
import { requirePerm } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { checked, optionalText, parseWhole, requireText, slugify, stationKey, text } from "@/lib/validators";
import { actionError } from "@/lib/errors";

export async function createPlaybook(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const name = requireText(text(formData.get("name")), "Name", 2, 120);
  const summary = requireText(text(formData.get("summary")), "Summary", 12, 2000);
  const audience = optionalText(text(formData.get("audience")), "Audience", 160);
  if (!name.ok) go("/desk/playbooks/new", "error", name.error);
  if (!summary.ok) go("/desk/playbooks/new", "error", summary.error);
  if (!audience.ok) go("/desk/playbooks/new", "error", audience.error);
  const slug = slugify(text(formData.get("slug")) || name.value);

  try {
    const playbook = await prisma.playbook.create({
      data: { name: name.value, slug, summary: summary.value, audience: audience.value, active: true },
    });
    await writeAudit({
      userId: user.id,
      action: "playbook.create",
      entityType: "Playbook",
      entityId: playbook.id,
      meta: { slug },
    });
    go(`/desk/playbooks/${playbook.id}`, "notice", "Playbook opened. Add the stations in order.");
  } catch (error) {
    go("/desk/playbooks/new", "error", actionError(error, "Could not create that playbook."));
  }
}

export async function updatePlaybook(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const id = text(formData.get("id"));
  const existing = await prisma.playbook.findUnique({ where: { id } });
  if (!existing) go("/desk/playbooks", "error", "That playbook is gone.");
  const back = `/desk/playbooks/${id}/edit`;
  const name = requireText(text(formData.get("name")), "Name", 2, 120);
  const summary = requireText(text(formData.get("summary")), "Summary", 12, 2000);
  const audience = optionalText(text(formData.get("audience")), "Audience", 160);
  if (!name.ok) go(back, "error", name.error);
  if (!summary.ok) go(back, "error", summary.error);
  if (!audience.ok) go(back, "error", audience.error);
  const slug = slugify(text(formData.get("slug")) || name.value);

  try {
    await prisma.playbook.update({
      where: { id },
      data: { name: name.value, slug, summary: summary.value, audience: audience.value, active: checked(formData.get("active")) },
    });
    await writeAudit({ userId: user.id, action: "playbook.update", entityType: "Playbook", entityId: id, meta: { slug } });
    go(`/desk/playbooks/${id}`, "notice", "Playbook saved. Accounts keep the steps they already copied.");
  } catch (error) {
    go(back, "error", actionError(error, "Could not save that playbook."));
  }
}

export async function deletePlaybook(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const id = text(formData.get("id"));
  const existing = await prisma.playbook.findUnique({ where: { id }, include: { _count: { select: { accounts: true } } } });
  if (!existing) go("/desk/playbooks", "error", "That playbook is already gone.");
  if (existing._count.accounts > 0) {
    go(`/desk/playbooks/${id}`, "error", "Move or remove the accounts on this playbook before deleting it.");
  }
  await prisma.playbook.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "playbook.delete",
    entityType: "Playbook",
    entityId: id,
    meta: { name: existing.name },
  });
  go("/desk/playbooks", "notice", `${existing.name} was deleted.`);
}

export async function createPlaybookStep(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const playbookId = text(formData.get("playbookId"));
  const playbook = await prisma.playbook.findUnique({ where: { id: playbookId } });
  if (!playbook) go("/desk/playbooks", "error", "That playbook is gone.");
  const back = `/desk/playbooks/${playbookId}`;
  const title = requireText(text(formData.get("title")), "Step title", 2, 140);
  const key = stationKey(text(formData.get("stationKey")));
  const detail = optionalText(text(formData.get("detail")), "Detail", 2000);
  const sort = parseWhole(text(formData.get("sortOrder")) || "1", "Order", 0, 100);
  const offset = parseWhole(text(formData.get("dueOffsetDays")) || "0", "Due offset", 0, 365);
  if (!title.ok) go(back, "error", title.error);
  if (!key.ok) go(back, "error", key.error);
  if (!detail.ok) go(back, "error", detail.error);
  if (!sort.ok) go(back, "error", sort.error);
  if (!offset.ok) go(back, "error", offset.error);

  const step = await prisma.playbookStep.create({
    data: {
      playbookId,
      title: title.value,
      stationKey: key.value,
      detail: detail.value,
      sortOrder: sort.value,
      dueOffsetDays: offset.value,
      required: checked(formData.get("required")),
    },
  });
  await writeAudit({
    userId: user.id,
    action: "playbook.step_add",
    entityType: "PlaybookStep",
    entityId: step.id,
    meta: { playbookId, title: title.value },
  });
  go(back, "notice", `${title.value} was added. New accounts will copy it. Open accounts stay as they are.`);
}

export async function updatePlaybookStep(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const id = text(formData.get("id"));
  const step = await prisma.playbookStep.findUnique({ where: { id } });
  if (!step) go("/desk/playbooks", "error", "That step is gone.");
  const back = `/desk/playbooks/${step.playbookId}/edit`;
  const title = requireText(text(formData.get("title")), "Step title", 2, 140);
  const key = stationKey(text(formData.get("stationKey")));
  const detail = optionalText(text(formData.get("detail")), "Detail", 2000);
  const sort = parseWhole(text(formData.get("sortOrder")), "Order", 0, 100);
  const offset = parseWhole(text(formData.get("dueOffsetDays")), "Due offset", 0, 365);
  if (!title.ok) go(back, "error", title.error);
  if (!key.ok) go(back, "error", key.error);
  if (!detail.ok) go(back, "error", detail.error);
  if (!sort.ok) go(back, "error", sort.error);
  if (!offset.ok) go(back, "error", offset.error);

  await prisma.playbookStep.update({
    where: { id },
    data: {
      title: title.value,
      stationKey: key.value,
      detail: detail.value,
      sortOrder: sort.value,
      dueOffsetDays: offset.value,
      required: checked(formData.get("required")),
    },
  });
  await writeAudit({
    userId: user.id,
    action: "playbook.step_update",
    entityType: "PlaybookStep",
    entityId: id,
    meta: { title: title.value },
  });
  go(back, "notice", `${title.value} saved on the playbook template.`);
}

export async function deletePlaybookStep(formData: FormData) {
  const user = await requirePerm("playbooks.write");
  const id = text(formData.get("id"));
  const step = await prisma.playbookStep.findUnique({ where: { id } });
  if (!step) go("/desk/playbooks", "error", "That step is already gone.");
  await prisma.playbookStep.delete({ where: { id } });
  await writeAudit({
    userId: user.id,
    action: "playbook.step_delete",
    entityType: "PlaybookStep",
    entityId: id,
    meta: { title: step.title, playbookId: step.playbookId },
  });
  go(`/desk/playbooks/${step.playbookId}/edit`, "notice", `${step.title} was removed from the template.`);
}
