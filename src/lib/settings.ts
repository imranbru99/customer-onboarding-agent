import { prisma } from "./prisma";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function isStallWatchEnabled() {
  return (await getSetting("stallWatchEnabled", "true")) === "true";
}

export async function settingMap() {
  const rows = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}
