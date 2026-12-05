import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Flash } from "@/components/flash";
import { PageHead, ProgressRibbon, StagePill, StatusPill } from "@/components/ui";
import { STEP_STATUSES, stageLabel, statusLabel } from "@/lib/constants";
import { loadAccount } from "@/lib/accounts";
import { dateInputValue, formatDay, formatWhen } from "@/lib/format";
import { readFlash } from "@/lib/query";
import { hasPerm, requirePerm } from "@/lib/session";
import { addAccountStep, deleteAccount, updateAccountStep } from "@/server/account-actions";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const account = await loadAccount(id);
  return { title: account?.company || "Account" };
}

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePerm("desk.enter");
  const { id } = await params;
  const flash = await readFlash(searchParams);
  const account = await loadAccount(id);
  if (!account) notFound();
  const canWrite = hasPerm(user, "accounts.write");
  return (
    <section>
      <PageHead
        kicker={account.playbook.name}
        title={account.company}
        lede={`${account.sponsor} · owner ${account.owner.name} · started ${formatDay(account.startedOn)} · ${account.done} of ${account.total} required · ${stageLabel(account.stage)}`}
      >
        <StagePill stage={account.stage} stalled={account.stalled} />
        {canWrite ? (
          <Link className="fm-btn-sand" href={`/desk/accounts/${account.id}/edit`}>
            Edit details
          </Link>
        ) : null}
      </PageHead>
      <Flash notice={flash.notice} error={flash.error} />
      <div className="fm-card" style={{ marginBottom: "1rem" }}>
        <ProgressRibbon progress={account.progress} />
        <p>
          <strong>{account.progress}%</strong> complete. {account.stalled ? "A required step is older than its due date." : "No required step is past due."}
          {account.stallFlagged ? " Watch has flagged this account." : ""}
        </p>
        {account.notes ? <p>{account.notes}</p> : null}
        {account.sponsorEmail ? <p className="fm-muted">Sponsor email on file: {account.sponsorEmail}. It is not used to send mail.</p> : null}
      </div>
      {account.steps.map((step) => (
        <article className="fm-step" key={step.id}>
          <div className="fm-split">
            <div>
              <h2>
                {String(step.sortOrder).padStart(2, "0")} {step.title}
              </h2>
              <p className="fm-muted">
                {step.required ? "Required" : "Optional"} · {step.detail || "No template detail."}
                {step.doneAt ? ` · done ${formatWhen(step.doneAt)}` : ""}
                {step.stalled ? ` · ${step.overdueDays} day${step.overdueDays === 1 ? "" : "s"} past due` : ""}
              </p>
            </div>
            <div>
              <StatusPill status={step.status} /> {step.stalled ? <span className="fm-pill late">Past due</span> : null}
            </div>
          </div>
          {canWrite ? (
            <form action={updateAccountStep} className="fm-step-form">
              <input type="hidden" name="id" value={step.id} />
              <label className="fm-field">
                <span className="fm-label">Status</span>
                <select className="fm-select" name="status" defaultValue={step.status}>
                  {STEP_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="fm-field">
                <span className="fm-label">Due (UTC)</span>
                <input className="fm-input" type="date" name="dueOn" defaultValue={dateInputValue(step.dueOn)} />
              </label>
              <label className="fm-field">
                <span className="fm-label">Note</span>
                <input className="fm-input" name="note" defaultValue={step.note} maxLength={2000} />
              </label>
              <button className="fm-btn" type="submit">
                Save step
              </button>
            </form>
          ) : (
            <p>
              Due {formatDay(step.dueOn)}. {step.note}
            </p>
          )}
        </article>
      ))}
      {canWrite ? (
        <form action={addAccountStep} className="fm-card" style={{ marginTop: "1rem" }}>
          <h2>Add a step on this account</h2>
          <p className="fm-muted">This does not change the playbook template.</p>
          <input type="hidden" name="accountId" value={account.id} />
          <div className="fm-inline">
            <label className="fm-field">
              <span className="fm-label">Title</span>
              <input className="fm-input" name="title" required minLength={2} />
            </label>
            <label className="fm-field">
              <span className="fm-label">Station key</span>
              <input className="fm-input" name="stationKey" placeholder="review" required />
            </label>
            <label className="fm-field">
              <span className="fm-label">Due</span>
              <input className="fm-input" type="date" name="dueOn" />
            </label>
            <label className="fm-field">
              <span className="fm-label">Order</span>
              <input className="fm-input" name="sortOrder" defaultValue="50" />
            </label>
          </div>
          <label className="fm-check">
            <input type="checkbox" name="required" defaultChecked /> Required
          </label>
          <label className="fm-field">
            <span className="fm-label">Detail</span>
            <input className="fm-input" name="detail" />
          </label>
          <button className="fm-btn-sand" type="submit">
            Add step
          </button>
        </form>
      ) : null}
      {hasPerm(user, "accounts.delete") ? (
        <form action={deleteAccount} style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={account.id} />
          <ConfirmButton label="Delete account" message={`Delete ${account.company} and its steps?`} />
        </form>
      ) : null}
    </section>
  );
}
