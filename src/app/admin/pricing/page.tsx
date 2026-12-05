import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Field, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { centsToInput } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { requirePerm } from "@/lib/session";
import { deletePlan, savePlan } from "@/server/content-actions";

export const metadata: Metadata = { title: "Plans" };

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePerm("content.write");
  const flash = await readFlash(searchParams);
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <section>
      <PageHead kicker="Plans" title="What the pricing page lists" lede="One feature per line. Prices are stored in cents." />
      <Flash notice={flash.notice} error={flash.error} />
      <form action={savePlan} className="fm-card">
        <h2>New plan</h2>
        <PlanFields />
        <button className="fm-btn" type="submit">
          Add plan
        </button>
      </form>
      {plans.map((plan) => (
        <form action={savePlan} className="fm-card" key={plan.id} style={{ marginTop: "0.8rem" }}>
          <input type="hidden" name="id" value={plan.id} />
          <PlanFields plan={plan} />
          <button className="fm-btn" type="submit">
            Save
          </button>
          <button className="fm-btn-danger" type="submit" formAction={deletePlan}>
            Delete
          </button>
        </form>
      ))}
    </section>
  );
}

function PlanFields({
  plan,
}: {
  plan?: {
    name: string;
    slug: string;
    priceCents: number;
    interval: string;
    description: string;
    features: string;
    highlighted: boolean;
    active: boolean;
    sortOrder: number;
  };
}) {
  return (
    <>
      <div className="fm-grid-3">
        <Field label="Name">
          <input className="fm-input" name="name" required defaultValue={plan?.name} />
        </Field>
        <Field label="Slug">
          <input className="fm-input" name="slug" defaultValue={plan?.slug} />
        </Field>
        <Field label="Price USD">
          <input className="fm-input" name="price" required defaultValue={plan ? centsToInput(plan.priceCents) : "0"} />
        </Field>
      </div>
      <div className="fm-grid-3">
        <Field label="Interval">
          <select className="fm-select" name="interval" defaultValue={plan?.interval || "month"}>
            <option value="month">month</option>
            <option value="year">year</option>
          </select>
        </Field>
        <Field label="Order">
          <input className="fm-input" name="sortOrder" defaultValue={String(plan?.sortOrder ?? 0)} />
        </Field>
      </div>
      <Field label="Description">
        <textarea className="fm-textarea" name="description" required defaultValue={plan?.description} />
      </Field>
      <Field label="Features">
        <textarea className="fm-textarea" name="features" required defaultValue={plan?.features} />
      </Field>
      <label className="fm-check">
        <input type="checkbox" name="highlighted" defaultChecked={plan?.highlighted} /> Highlighted
      </label>
      <label className="fm-check">
        <input type="checkbox" name="active" defaultChecked={plan?.active ?? true} /> Active
      </label>
    </>
  );
}
