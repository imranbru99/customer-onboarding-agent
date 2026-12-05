"use server";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requirePerm } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/redirects";
import { actionError } from "@/lib/errors";
import {
  checked,
  optionalText,
  parseContactStatus,
  parseMoney,
  parseWhole,
  requireText,
  slugify,
  text,
} from "@/lib/validators";

export async function savePost(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  const title = requireText(text(formData.get("title")), "Title", 4, 160);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 300);
  const content = requireText(text(formData.get("content")), "Body", 40, 20000);
  if (!title.ok) go(back, "error", title.error);
  if (!excerpt.ok) go(back, "error", excerpt.error);
  if (!content.ok) go(back, "error", content.error);
  const slug = slugify(text(formData.get("slug")) || title.value);
  const published = checked(formData.get("published"));
  const data = {
    title: title.value,
    slug,
    excerpt: excerpt.value,
    content: content.value,
    published,
    publishedAt: published ? new Date() : null,
    authorId: user.id,
  };

  try {
    if (id) {
      const existing = await prisma.blogPost.findUnique({ where: { id } });
      if (!existing) go("/admin/blog", "error", "That post is gone.");
      await prisma.blogPost.update({
        where: { id },
        data: { ...data, publishedAt: published ? existing.publishedAt || new Date() : null },
      });
      await writeAudit({ userId: user.id, action: "blog.update", entityType: "BlogPost", entityId: id, meta: { slug } });
      go(`/admin/blog/${id}`, "notice", "Post saved.");
    }
    const post = await prisma.blogPost.create({ data });
    await writeAudit({ userId: user.id, action: "blog.create", entityType: "BlogPost", entityId: post.id, meta: { slug } });
    go(`/admin/blog/${post.id}`, "notice", "Post created.");
  } catch (error) {
    go(back, "error", actionError(error, "Could not save that post."));
  }
}

export async function deletePost(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) go("/admin/blog", "error", "That post is already gone.");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "blog.delete", entityType: "BlogPost", entityId: id, meta: { slug: existing.slug } });
  go("/admin/blog", "notice", "Post deleted.");
}

export async function saveTestimonial(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const quote = requireText(text(formData.get("quote")), "Quote", 12, 600);
  const author = requireText(text(formData.get("author")), "Author", 2, 80);
  const role = requireText(text(formData.get("role")), "Role", 2, 80);
  const company = requireText(text(formData.get("company")), "Company", 2, 80);
  if (!quote.ok) go("/admin/testimonials", "error", quote.error);
  if (!author.ok) go("/admin/testimonials", "error", author.error);
  if (!role.ok) go("/admin/testimonials", "error", role.error);
  if (!company.ok) go("/admin/testimonials", "error", company.error);
  const data = {
    quote: quote.value,
    author: author.value,
    role: role.value,
    company: company.value,
    published: checked(formData.get("published")),
  };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await writeAudit({ userId: user.id, action: "testimonial.update", entityType: "Testimonial", entityId: id });
  } else {
    const row = await prisma.testimonial.create({ data });
    await writeAudit({ userId: user.id, action: "testimonial.create", entityType: "Testimonial", entityId: row.id });
  }
  go("/admin/testimonials", "notice", "Story saved.");
}

export async function deleteTestimonial(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "testimonial.delete", entityType: "Testimonial", entityId: id });
  go("/admin/testimonials", "notice", "Story removed.");
}

export async function savePlan(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const name = requireText(text(formData.get("name")), "Name", 2, 60);
  const description = requireText(text(formData.get("description")), "Description", 8, 400);
  const features = requireText(text(formData.get("features")), "Features", 4, 2000);
  const price = parseMoney(text(formData.get("price")));
  const interval = text(formData.get("interval")) === "year" ? "year" : "month";
  const sort = parseWhole(text(formData.get("sortOrder")) || "0", "Order", 0, 20);
  if (!name.ok) go("/admin/pricing", "error", name.error);
  if (!description.ok) go("/admin/pricing", "error", description.error);
  if (!features.ok) go("/admin/pricing", "error", features.error);
  if (!price.ok) go("/admin/pricing", "error", price.error);
  if (!sort.ok) go("/admin/pricing", "error", sort.error);
  const slug = slugify(text(formData.get("slug")) || name.value);
  const data = {
    name: name.value,
    slug,
    description: description.value,
    features: features.value,
    priceCents: price.value,
    interval,
    sortOrder: sort.value,
    highlighted: checked(formData.get("highlighted")),
    active: checked(formData.get("active")),
  };
  try {
    if (id) {
      await prisma.pricingPlan.update({ where: { id }, data });
      await writeAudit({ userId: user.id, action: "pricing.update", entityType: "PricingPlan", entityId: id });
    } else {
      const row = await prisma.pricingPlan.create({ data });
      await writeAudit({ userId: user.id, action: "pricing.create", entityType: "PricingPlan", entityId: row.id });
    }
    go("/admin/pricing", "notice", "Plan saved.");
  } catch (error) {
    go("/admin/pricing", "error", actionError(error, "Could not save that plan."));
  }
}

export async function deletePlan(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "pricing.delete", entityType: "PricingPlan", entityId: id });
  go("/admin/pricing", "notice", "Plan removed.");
}

const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"]);

export async function uploadMedia(formData: FormData) {
  const user = await requirePerm("content.write");
  const file = formData.get("file");
  const alt = optionalText(text(formData.get("alt")), "Alt text", 180);
  if (!alt.ok) go("/admin/media", "error", alt.error);
  if (!(file instanceof File) || file.size === 0) go("/admin/media", "error", "Choose an image file.");
  if (file.size > 2_000_000) go("/admin/media", "error", "Images must be 2 MB or smaller.");
  if (!ALLOWED_MIME.has(file.type)) go("/admin/media", "error", "Use PNG, JPEG, WebP, GIF, or SVG.");
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
  const filename = `${Date.now()}-${safe || "image"}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(directory, filename), bytes);
  const asset = await prisma.mediaAsset.create({
    data: {
      filename,
      mimeType: file.type,
      sizeBytes: file.size,
      url: `/uploads/${filename}`,
      alt: alt.value,
      uploadedById: user.id,
    },
  });
  await writeAudit({ userId: user.id, action: "media.upload", entityType: "MediaAsset", entityId: asset.id, meta: { filename } });
  go("/admin/media", "notice", "Image stored on this desk.");
}

export async function deleteMedia(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) go("/admin/media", "error", "That file is already gone.");
  if (asset.url.startsWith("/uploads/")) {
    await unlink(path.join(process.cwd(), "public", asset.url)).catch(() => undefined);
  }
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "media.delete", entityType: "MediaAsset", entityId: id });
  go("/admin/media", "notice", "Image removed.");
}

export async function updateContact(formData: FormData) {
  const user = await requirePerm("content.write");
  const id = text(formData.get("id"));
  const status = parseContactStatus(text(formData.get("status")));
  if (!status.ok) go("/admin/contacts", "error", status.error);
  const assigneeId = text(formData.get("assigneeId"));
  await prisma.contactMessage.update({
    where: { id },
    data: { status: status.value, assigneeId: assigneeId || null },
  });
  await writeAudit({
    userId: user.id,
    action: "contact.update",
    entityType: "ContactMessage",
    entityId: id,
    meta: { status: status.value },
  });
  go("/admin/contacts", "notice", "Message updated. No email was sent.");
}
