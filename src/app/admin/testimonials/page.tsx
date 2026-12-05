import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";

export const metadata: Metadata = { title: "Stories admin" };

export default async function TestimonialsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const flash = await readFlash(searchParams);
  const rows = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <section>
      <PageHead kicker="Stories" title="Quotes on the public page" />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={saveTestimonial} className="fm-card">
        <h2>New story</h2>
        <Field label="Quote">
          <textarea className="fm-textarea" name="quote" required />
        </Field>
        <div className="fm-grid-3">
          <Field label="Author">
            <input className="fm-input" name="author" required />
          </Field>
          <Field label="Role">
            <input className="fm-input" name="role" required />
          </Field>
          <Field label="Company">
            <input className="fm-input" name="company" required />
          </Field>
        </div>
        <label className="fm-check">
          <input type="checkbox" name="published" defaultChecked /> Published
        </label>
        <button className="fm-btn" type="submit">
          Add story
        </button>
      </form>
      {rows.map((row) => (
        <form action={saveTestimonial} className="fm-card" key={row.id} style={{ marginTop: "0.8rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <Field label="Quote">
            <textarea className="fm-textarea" name="quote" defaultValue={row.quote} required />
          </Field>
          <div className="fm-grid-3">
            <Field label="Author">
              <input className="fm-input" name="author" defaultValue={row.author} required />
            </Field>
            <Field label="Role">
              <input className="fm-input" name="role" defaultValue={row.role} required />
            </Field>
            <Field label="Company">
              <input className="fm-input" name="company" defaultValue={row.company} required />
            </Field>
          </div>
          <label className="fm-check">
            <input type="checkbox" name="published" defaultChecked={row.published} /> Published
          </label>
          <button className="fm-btn" type="submit">
            Save
          </button>
          <button className="fm-btn-danger" type="submit" formAction={deleteTestimonial}>
            Delete
          </button>
        </form>
      ))}
    </section>
  );
}
