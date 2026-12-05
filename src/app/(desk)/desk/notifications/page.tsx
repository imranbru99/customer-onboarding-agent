import Link from "next/link";
import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Empty, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { requireUser } from "@/lib/session";
import { markAllRead, markNotificationRead } from "@/server/system-actions";

export const metadata: Metadata = { title: "Notices" };

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const flash = await readFlash(searchParams);
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <section>
      <PageHead kicker="Notices" title="Inside the desk" lede="Stall watch writes here. Nothing is emailed.">
        <form action={markAllRead}>
          <button className="fm-btn-sand" type="submit">
            Mark all read
          </button>
        </form>
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      {notes.length === 0 ? (
        <Empty title="No notices" body="When a required step passes its due date and the job runs, the owner sees it here." />
      ) : (
        notes.map((note) => (
          <article className="fm-card" key={note.id} style={{ marginBottom: "0.7rem" }}>
            <p className="fm-kicker">{note.read ? "Read" : "Unread"} · {formatWhen(note.createdAt)}</p>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
            {note.href ? <Link href={note.href}>Open the account</Link> : null}
            {!note.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <button className="fm-btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            ) : null}
          </article>
        ))
      )}
    </section>
  );
}
