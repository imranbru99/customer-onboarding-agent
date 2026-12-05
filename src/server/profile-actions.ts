"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { oneOf, optionalText, parsePassword, parseTheme, requireText, text } from "@/lib/validators";
import { TIMEZONES } from "@/lib/constants";

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const title = optionalText(text(formData.get("title")), "Title", 80);
  const theme = parseTheme(text(formData.get("theme")));
  const timezone = oneOf(text(formData.get("timezone")), TIMEZONES, "time zone");
  if (!name.ok) go("/desk/profile", "error", name.error);
  if (!title.ok) go("/desk/profile", "error", title.error);
  if (!theme.ok) go("/desk/profile", "error", theme.error);
  if (!timezone.ok) go("/desk/profile", "error", timezone.error);

  await prisma.user.update({
    where: { id: user.id },
    data: { name: name.value, title: title.value, theme: theme.value, timezone: timezone.value },
  });
  await writeAudit({ userId: user.id, action: "profile.update", entityType: "User", entityId: user.id });
  go("/desk/profile", "notice", "Profile saved. Due dates on the desk stay in UTC.");
}

export async function updatePassword(formData: FormData) {
  const user = await requireUser();
  const current = text(formData.get("current"));
  const next = parsePassword(text(formData.get("next")));
  const confirm = text(formData.get("confirm"));
  if (!next.ok) go("/desk/profile", "error", next.error);
  if (next.value !== confirm) go("/desk/profile", "error", "New passwords do not match.");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) {
    go("/desk/profile", "error", "Current password does not match.");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next.value, 10) },
  });
  await writeAudit({ userId: user.id, action: "profile.password", entityType: "User", entityId: user.id });
  go("/desk/profile", "notice", "Password updated.");
}
