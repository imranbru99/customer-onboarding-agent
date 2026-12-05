import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Stories" };

export default async function StoriesPage() {
  const rows = await prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } });
  return (
    <section className="fm-wrap fm-page">
      <p className="fm-kicker">From customer teams</p>
      <h1>They stopped hearing about stalls on Monday.</h1>
      <div className="fm-grid-3" style={{ marginTop: "1.2rem" }}>
        {rows.map((row) => (
          <blockquote className="fm-card" key={row.id}>
            <p className="fm-quote">“{row.quote}”</p>
            <footer>
              <strong>{row.author}</strong>
              <div className="fm-muted">
                {row.role}, {row.company}
              </div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
