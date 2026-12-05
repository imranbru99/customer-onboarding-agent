import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { Field } from "@/components/ui";
import { first } from "@/lib/query";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = first(params.next) || "/desk";
  return (
    <section className="fm-wrap fm-page fm-narrow">
      <p className="fm-kicker">Sign in</p>
      <h1>Return to the lane.</h1>
      <Flash notice={first(params.notice)} error={first(params.error)} />
      <form action={login} className="fm-card">
        <input type="hidden" name="next" value={next.startsWith("/") && !next.startsWith("//") ? next : "/desk"} />
        <Field label="Email">
          <input className="fm-input" name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input className="fm-input" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <button className="fm-btn" type="submit">
          Sign in
        </button>
      </form>
      <p>
        Need a sponsor login? <Link href="/register">Register</Link>
      </p>
    </section>
  );
}
