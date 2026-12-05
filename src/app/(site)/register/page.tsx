import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { Field } from "@/components/ui";
import { readFlash } from "@/lib/query";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const flash = await readFlash(searchParams);
  return (
    <section className="fm-wrap fm-page fm-narrow">
      <p className="fm-kicker">Register</p>
      <h1>Follow the lanes.</h1>
      <p>This login can read accounts. It cannot edit steps, roles, or users.</p>
      <Flash notice={flash.notice} error={flash.error} />
      <form action={register} className="fm-card">
        <Field label="Name">
          <input className="fm-input" name="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Email">
          <input className="fm-input" name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input className="fm-input" name="password" type="password" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm password">
          <input className="fm-input" name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <button className="fm-btn" type="submit">
          Create login
        </button>
      </form>
      <p>
        Already on the desk? <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
