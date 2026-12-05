import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { markNotificationRead } from "@/server/system-actions";

export const metadata: Metadata = { title: "All notices" };

export default async function AdminNoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const flash = await readFlash(searchParams);
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { user: true },
  });
  return (
    <section>
      <PageHead kicker="Notices" title="Every in-app notice" lede="These rows are the only delivery. There is no mail transport." />
      <Flash notice={flash.notice} error={flash.error} />
      {notes.map((note) => (
        <article className="fm-card" key={note.id} style={{ marginBottom: "0.7rem" }}>
          <p className="fm-kicker">
            {note.user.name} · {note.read ? "read" : "unread"} · {formatWhen(note.createdAt)}
          </p>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          {!note.read ? (
            <form action={markNotificationRead}>
              <input type="hidden" name="id" value={note.id} />
              <input type="hidden" name="return" value="admin" />
              <button className="fm-btn-ghost" type="submit">
                Mark read
              </button>
            </form>
          ) : null}
        </article>
      ))}
    </section>
  );
}
