import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { THEMES, TIMEZONES } from "@/lib/constants";
import { readFlash } from "@/lib/query";
import { requireUser } from "@/lib/session";
import { updatePassword, updateProfile } from "@/server/profile-actions";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const flash = await readFlash(searchParams);
  return (
    <section className="fm-narrow">
      <PageHead kicker="Profile" title={user.name} lede={`${user.email} · ${user.role.name}. Due dates on accounts stay in UTC even if you pick another zone for your own label.`} />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={updateProfile} className="fm-card">
        <Field label="Name">
          <input className="fm-input" name="name" defaultValue={user.name} required />
        </Field>
        <Field label="Title">
          <input className="fm-input" name="title" defaultValue={user.title} />
        </Field>
        <Field label="Theme">
          <select className="fm-select" name="theme" defaultValue={user.theme}>
            {THEMES.map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Time zone label">
          <select className="fm-select" name="timezone" defaultValue={user.timezone}>
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </Field>
        <button className="fm-btn" type="submit">
          Save profile
        </button>
      </form>
      <form action={updatePassword} className="fm-card" style={{ marginTop: "1rem" }}>
        <h2>Password</h2>
        <Field label="Current password">
          <input className="fm-input" type="password" name="current" autoComplete="current-password" required />
        </Field>
        <Field label="New password">
          <input className="fm-input" type="password" name="next" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm">
          <input className="fm-input" type="password" name="confirm" autoComplete="new-password" required />
        </Field>
        <button className="fm-btn-sand" type="submit">
          Update password
        </button>
      </form>
    </section>
  );
}
