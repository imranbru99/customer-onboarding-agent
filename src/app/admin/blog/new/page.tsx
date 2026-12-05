import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PostForm } from "@/components/post-form";
import { PageHead } from "@/components/ui";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const flash = await readFlash(searchParams);
  return (
    <section className="fm-narrow">
      <PageHead kicker="Journal" title="Write a post" lede="Separate paragraphs with a blank line. The public journal shows published posts only." />
      <Flash notice={flash.notice} error={flash.error} />
      <PostForm />
    </section>
  );
}
