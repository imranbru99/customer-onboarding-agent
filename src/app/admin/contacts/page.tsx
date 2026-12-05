import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageHead } from "@/components/ui";
import { CONTACT_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { updateContact } from "@/server/content-actions";

export const metadata: Metadata = { title: "Messages" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const flash = await readFlash(searchParams);
  const [messages, users] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, include: { assignee: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <section>
      <PageHead kicker="Messages" title="Contact form inbox" lede="People write the desk. Firstmile stores the note and does not reply by email." />
      <Flash notice={flash.notice} error={flash.error} />
      {messages.map((message) => (
        <article className="fm-card" key={message.id} style={{ marginBottom: "0.8rem" }}>
          <p className="fm-kicker">
            {message.topic} · {formatWhen(message.createdAt)}
          </p>
          <h2>
            {message.name} · {message.company || "No company"}
          </h2>
          <p>{message.message}</p>
          <p className="fm-muted">{message.email}</p>
          <form action={updateContact} className="fm-inline">
            <input type="hidden" name="id" value={message.id} />
            <label className="fm-field">
              <span className="fm-label">Status</span>
              <select className="fm-select" name="status" defaultValue={message.status}>
                {CONTACT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="fm-field">
              <span className="fm-label">Assignee</span>
              <select className="fm-select" name="assigneeId" defaultValue={message.assigneeId || ""}>
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="fm-btn" type="submit">
              Update
            </button>
          </form>
        </article>
      ))}
    </section>
  );
}
