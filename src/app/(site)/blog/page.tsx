import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <section className="fm-wrap fm-page">
      <p className="fm-kicker">Journal</p>
      <h1>Notes from the first mile.</h1>
      <div className="fm-grid-3" style={{ marginTop: "1.2rem" }}>
        {posts.map((post) => (
          <article className="fm-card" key={post.id}>
            <p className="fm-kicker">{post.publishedAt ? formatDay(post.publishedAt) : "Draft"}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
