"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { hasPerm, requirePerm } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { actionError } from "@/lib/errors";
import { optionalText, parseEmail, parsePassword, requireText, text } from "@/lib/validators";

export async function createUser(formData: FormData) {
  const actor = await requirePerm("users.write");
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const password = parsePassword(text(formData.get("password")));
  const title = optionalText(text(formData.get("title")), "Title", 80);
  const roleId = text(formData.get("roleId"));
  if (!name.ok) go("/admin/users/new", "error", name.error);
  if (!email.ok) go("/admin/users/new", "error", email.error);
  if (!password.ok) go("/admin/users/new", "error", password.error);
  if (!title.ok) go("/admin/users/new", "error", title.error);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) go("/admin/users/new", "error", "Choose a role.");
  if (role.key === "admin" && !hasPerm(actor, "roles.write")) {
    go("/admin/users/new", "error", "Staff cannot assign the admin role.");
  }

  try {
    const user = await prisma.user.create({
      data: {
        name: name.value,
        email: email.value,
        passwordHash: await bcrypt.hash(password.value, 10),
        roleId: role.id,
        title: title.value,
      },
    });
    await writeAudit({
      userId: actor.id,
      action: "user.create",
      entityType: "User",
      entityId: user.id,
      meta: { email: user.email, role: role.key },
    });
    go(`/admin/users/${user.id}`, "notice", `${user.name} can sign in.`);
  } catch (error) {
    go("/admin/users/new", "error", actionError(error, "Could not create that user."));
  }
}

export async function updateUser(formData: FormData) {
  const actor = await requirePerm("users.write");
  const id = text(formData.get("id"));
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) go("/admin/users", "error", "That user is gone.");
  const back = `/admin/users/${id}`;
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const title = optionalText(text(formData.get("title")), "Title", 80);
  const passwordRaw = text(formData.get("password"));
  if (!name.ok) go(back, "error", name.error);
  if (!email.ok) go(back, "error", email.error);
  if (!title.ok) go(back, "error", title.error);

  const requestedRoleId = text(formData.get("roleId")) || existing.roleId;
  if (requestedRoleId !== existing.roleId && !hasPerm(actor, "roles.write")) {
    go(back, "error", "Staff cannot change roles.");
  }
  const role = await prisma.role.findUnique({ where: { id: requestedRoleId } });
  if (!role) go(back, "error", "Choose a role.");
  if (existing.role.key === "admin" && role.key !== "admin") {
    const admins = await prisma.user.count({ where: { role: { key: "admin" } } });
    if (admins <= 1) go(back, "error", "Keep at least one admin on the desk.");
  }

  const data: { name: string; email: string; title: string; roleId: string; passwordHash?: string } = {
    name: name.value,
    email: email.value,
    title: title.value,
    roleId: role.id,
  };
  if (passwordRaw) {
    const password = parsePassword(passwordRaw);
    if (!password.ok) go(back, "error", password.error);
    data.passwordHash = await bcrypt.hash(password.value, 10);
  }

  try {
    await prisma.user.update({ where: { id }, data });
    await writeAudit({
      userId: actor.id,
      action: "user.update",
      entityType: "User",
      entityId: id,
      meta: { email: email.value, role: role.key },
    });
    go(back, "notice", "User saved.");
  } catch (error) {
    go(back, "error", actionError(error, "Could not save that user."));
  }
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePerm("users.delete");
  const id = text(formData.get("id"));
  if (id === actor.id) go("/admin/users", "error", "You cannot delete the account you are signed in with.");
  const existing = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { ownedAccounts: true } } },
  });
  if (!existing) go("/admin/users", "error", "That user is already gone.");
  if (existing._count.ownedAccounts > 0) {
    go(`/admin/users/${id}`, "error", "Reassign their accounts before deleting this user.");
  }
  if (existing.role.key === "admin") {
    const admins = await prisma.user.count({ where: { role: { key: "admin" } } });
    if (admins <= 1) go(`/admin/users/${id}`, "error", "Keep at least one admin.");
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "user.delete",
    entityType: "User",
    entityId: id,
    meta: { email: existing.email },
  });
  go("/admin/users", "notice", `${existing.name} was deleted.`);
}

export async function updateRolePermissions(formData: FormData) {
  const actor = await requirePerm("roles.write");
  if (!hasPerm(actor, "roles.write")) go("/admin/roles", "error", "Staff cannot edit roles.");
  const id = text(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) go("/admin/roles", "error", "That role is gone.");
  const back = `/admin/roles/${id}`;
  const description = optionalText(text(formData.get("description")), "Description", 400);
  if (!description.ok) go(back, "error", description.error);
  const ids = formData.getAll("permissionId").map((value) => String(value));
  const permissions = await prisma.permission.findMany({ where: { id: { in: ids } } });
  if (role.key === "admin") {
    const keys = new Set(permissions.map((permission) => permission.key));
    if (!keys.has("roles.write") || !keys.has("users.delete") || !keys.has("admin.enter")) {
      go(back, "error", "The admin role must keep admin access, role editing, and user deletion.");
    }
  }

  await prisma.$transaction([
    prisma.role.update({ where: { id }, data: { description: description.value } }),
    prisma.rolePermission.deleteMany({ where: { roleId: id } }),
    prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    }),
  ]);
  await writeAudit({
    userId: actor.id,
    action: "role.update",
    entityType: "Role",
    entityId: id,
    meta: { key: role.key, permissions: permissions.map((permission) => permission.key) },
  });
  go(back, "notice", `${role.name} permissions saved.`);
}
