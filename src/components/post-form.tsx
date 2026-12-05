import { Field } from "@/components/ui";
import { savePost } from "@/server/content-actions";

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; published: boolean };
}) {
  return (
    <form action={savePost} className="fm-card">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title">
        <input className="fm-input" name="title" required defaultValue={post?.title} />
      </Field>
      <Field label="Slug">
        <input className="fm-input" name="slug" defaultValue={post?.slug} placeholder="Generated from the title if empty" />
      </Field>
      <Field label="Excerpt">
        <textarea className="fm-textarea" name="excerpt" required defaultValue={post?.excerpt} />
      </Field>
      <Field label="Body">
        <textarea className="fm-textarea" name="content" required minLength={40} defaultValue={post?.content} style={{ minHeight: "16rem" }} />
      </Field>
      <label className="fm-check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} /> Published
      </label>
      <button className="fm-btn" type="submit">
        Save post
      </button>
    </form>
  );
}
