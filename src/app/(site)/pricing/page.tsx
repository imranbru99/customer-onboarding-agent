import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <section className="fm-wrap fm-page">
      <p className="fm-kicker">Plans</p>
      <h1>Pay for the desk, not for a mailer.</h1>
      <p className="fm-lede">Every plan stores notices inside Firstmile. None of them send email.</p>
      <div className="fm-grid-3" style={{ marginTop: "1.2rem" }}>
        {plans.map((plan) => (
          <article className={plan.highlighted ? "fm-card-teal" : "fm-card"} key={plan.id}>
            <p className="fm-kicker">{plan.highlighted ? "Usual desk" : "Plan"}</p>
            <h2>{plan.name}</h2>
            <p className="fm-price">
              {money(plan.priceCents)}
              <small> / {plan.interval}</small>
            </p>
            <p>{plan.description}</p>
            <ul className="fm-list">
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
