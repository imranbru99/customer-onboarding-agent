import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Flash } from "@/components/flash";
import { PostForm } from "@/components/post-form";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { deletePost } from "@/server/content-actions";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <section className="fm-narrow">
      <PageHead kicker={post.published ? "Published" : "Draft"} title={post.title} />
      <Flash notice={flash.notice} error={flash.error} />
      <PostForm post={post} />
      <form action={deletePost} style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <ConfirmButton label="Delete post" message="Delete this post from the journal?" />
      </form>
    </section>
  );
}
