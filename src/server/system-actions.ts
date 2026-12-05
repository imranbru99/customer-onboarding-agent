"use server";

import { prisma } from "@/lib/prisma";
import { hasPerm, requirePerm, requireUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { checked, optionalText, text } from "@/lib/validators";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";

export async function updateSettings(formData: FormData) {
  const user = await requirePerm("settings.write");
  const orgName = optionalText(text(formData.get("orgName")), "Organization", 80);
  const deskNote = optionalText(text(formData.get("deskNote")), "Desk note", 500);
  if (!orgName.ok) go("/admin/settings", "error", orgName.error);
  if (!deskNote.ok) go("/admin/settings", "error", deskNote.error);
  const stallWatchEnabled = checked(formData.get("stallWatchEnabled")) ? "true" : "false";
  const pairs = [
    ["stallWatchEnabled", stallWatchEnabled],
    ["orgName", orgName.value || "Firstmile"],
    ["deskNote", deskNote.value],
  ] as const;
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit({
    userId: user.id,
    action: "settings.update",
    entityType: "Setting",
    meta: { stallWatchEnabled },
  });
  go("/admin/settings", "notice", stallWatchEnabled === "true" ? "Stall watch is on." : "Stall watch is off. The desk still shows real due dates.");
}

export async function enqueueStall(formData: FormData) {
  const user = await requirePerm("jobs.run");
  const job = await enqueueJob("ONBOARD_STALL", { requestedBy: user.id }, user.id);
  const back = text(formData.get("return")) === "desk" ? "/desk/watch" : "/admin/jobs";
  go(back, "notice", `ONBOARD_STALL queued (${job.id.slice(0, 8)}). Run the queue to apply it.`);
}

export async function runJobQueue(formData: FormData) {
  const user = await requirePerm("jobs.run");
  const summary = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.process",
    entityType: "Job",
    meta: { processed: summary.processed },
  });
  const back = text(formData.get("return")) === "desk" ? "/desk/watch" : "/admin/jobs";
  const detail = summary.jobs.map((job) => `${job.type}: ${job.detail}`).join(" ") || "The queue was empty.";
  go(back, "notice", `Processed ${summary.processed} job(s). ${detail}`);
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const note = await prisma.notification.findUnique({ where: { id } });
  if (!note) go("/desk/notifications", "error", "That notice is gone.");
  if (note.userId !== user.id && !hasPerm(user, "admin.enter")) {
    go("/desk/notifications", "error", "That notice belongs to someone else.");
  }
  await prisma.notification.update({ where: { id }, data: { read: true } });
  const back = text(formData.get("return")) === "admin" ? "/admin/notifications" : "/desk/notifications";
  go(back, "notice", "Notice marked read.");
}

export async function markAllRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  go("/desk/notifications", "notice", "Your notices are marked read.");
}
