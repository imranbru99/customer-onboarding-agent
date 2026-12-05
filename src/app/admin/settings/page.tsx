import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { readFlash } from "@/lib/query";
import { settingMap } from "@/lib/settings";
import { requirePerm } from "@/lib/session";
import { updateSettings } from "@/server/system-actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("settings.write");
  const flash = await readFlash(searchParams);
  const settings = await settingMap();
  return (
    <section className="fm-narrow">
      <PageHead kicker="Settings" title="Stall watch flag" lede="The desk always shows a stall from the due date. This flag decides whether the job records it and notifies the owner." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={updateSettings} className="fm-card">
        <label className="fm-check">
          <input type="checkbox" name="stallWatchEnabled" defaultChecked={settings.stallWatchEnabled !== "false"} />
          stallWatchEnabled
        </label>
        <Field label="Organization name">
          <input className="fm-input" name="orgName" defaultValue={settings.orgName || "Firstmile"} />
        </Field>
        <Field label="Desk note">
          <textarea className="fm-textarea" name="deskNote" defaultValue={settings.deskNote || ""} />
        </Field>
        <button className="fm-btn" type="submit">
          Save settings
        </button>
      </form>
    </section>
  );
}
