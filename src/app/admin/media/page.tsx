import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { deleteMedia, uploadMedia } from "@/server/content-actions";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const flash = await readFlash(searchParams);
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { uploadedBy: true } });
  return (
    <section>
      <PageHead kicker="Media" title="Images kept with the desk" lede="Uploads land in public/uploads. Seed drawings stay in public/media and are not deleted from disk." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={uploadMedia} className="fm-card" encType="multipart/form-data">
        <Field label="Image">
          <input className="fm-input" type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" required />
        </Field>
        <Field label="Alt text">
          <input className="fm-input" name="alt" />
        </Field>
        <button className="fm-btn" type="submit">
          Upload
        </button>
      </form>
      <div className="fm-media-grid" style={{ marginTop: "1rem" }}>
        {assets.map((asset) => (
          <figure key={asset.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset.url} alt={asset.alt || asset.filename} />
            <figcaption>
              <strong>{asset.filename}</strong>
              <div className="fm-muted">
                {asset.mimeType} · {asset.sizeBytes} bytes
                {asset.uploadedBy ? ` · ${asset.uploadedBy.name}` : ""}
              </div>
              <form action={deleteMedia}>
                <input type="hidden" name="id" value={asset.id} />
                <button className="fm-btn-danger" type="submit">
                  Remove
                </button>
              </form>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
