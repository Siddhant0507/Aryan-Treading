import Link from "next/link";

import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { Avatar, Pill } from "@/components/kit/badges";
import { linkClass } from "@/components/kit/buttons";
import { SectionCard, StatCard } from "@/components/kit/card";
import { Bar, Ring } from "@/components/kit/progress";
import { authorities } from "@/lib/data/authorities";
import { feeTotals } from "@/lib/data/fees";
import { pipelineIds, projectById, projects } from "@/lib/data/projects";
import { staff, staffById } from "@/lib/data/staff";
import { warnings } from "@/lib/data/warnings";
import { cn } from "@/lib/utils";

/** Four figure cards with rings, each opening its section. */
export function DashboardStats() {
  const ocDone = projects.filter((p) => p.stages[2] === "done").length;
  const workDone = staff.reduce((n, s) => n + s.done, 0);
  const workAll = staff.reduce((n, s) => n + s.allotted, 0);
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard
        href="/admin/approvals"
        leading={<Ring value={33} tone="success" />}
        label="Projects"
        value={projects.length}
        sub={`${ocDone} OC received · ${projects.length - ocDone} active`}
      />
      <StatCard
        href="/admin/fees"
        leading={<Ring value={feeTotals.paidPercent} />}
        label="Fees collected"
        value={feeTotals.paid}
        sub={`${feeTotals.outstanding} pending`}
      />
      <StatCard
        href="/admin/staff/allot"
        leading={<Ring value={64} tone="info" />}
        label="Staff work"
        value={`${workDone} of ${workAll}`}
        sub="done this month"
      />
      <StatCard
        href="/admin/checklist"
        leading={<Ring value={72} tone="purple" />}
        label="Documents"
        value="118 of 164"
        sub="submitted, 9 missing"
      />
    </div>
  );
}

/** Approval pipeline: each project's stages, authority and percentage. */
export function PipelineCard() {
  const counts = authorities
    .map((a) => `${a.label} ${projects.filter((p) => p.authority === a.id).length}`)
    .join(" · ");
  return (
    <SectionCard
      title="Approval pipeline"
      actions={
        <>
          <span className="text-[13px] text-ink-muted">{counts}</span>
          <Link href="/admin/approvals" className={linkClass}>
            All projects
          </Link>
        </>
      }
    >
      {pipelineIds.map((id) => {
        const p = projectById(id)!;
        return (
          <Link
            key={p.id}
            href={`/admin/approvals/${p.id}`}
            className="block border-b border-line-soft py-3.5 text-ink no-underline last:border-b-0 hover:text-ink"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[15px] font-semibold">{p.name}</div>
                <div className="text-[12.5px] text-ink-muted">
                  {p.client} · {p.status}
                </div>
              </div>
              <div className="flex flex-none items-center gap-2">
                <AuthorityTag id={p.authority} />
                <span className="text-sm font-bold">{p.progress}%</span>
              </div>
            </div>
            <StagePills stages={p.stages} />
          </Link>
        );
      })}
    </SectionCard>
  );
}

function dueLabel(when: string, deadline: string) {
  if (when === "Due today") return { text: "Today", cls: "text-danger" };
  if (when === "Due tomorrow") return { text: "Tomorrow", cls: "text-orange" };
  return { text: deadline, cls: "text-info" };
}

/** Next deadlines (today onwards) with who and priority. */
export function DeadlinesCard() {
  const upcoming = warnings.filter((w) => !w.when.includes("overdue"));
  return (
    <SectionCard
      title="Upcoming deadlines"
      actions={
        <Link href="/admin/warnings" className={linkClass}>
          Timeline warnings
        </Link>
      }
    >
      {upcoming.map((w) => {
        const due = dueLabel(w.when, w.deadline);
        return (
          <div
            key={w.id}
            className="flex items-center gap-3 border-b border-line-soft py-2.5 last:border-b-0"
          >
            <span className={cn("w-[74px] flex-none text-[12.5px] font-bold", due.cls)}>
              {due.text}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{w.title}</div>
              <div className="text-[12.5px] text-ink-muted">
                {w.project} · {staffById(w.who).name}
              </div>
            </div>
            <Pill tone={w.priority === "High" ? "danger" : "warn"}>{w.priority}</Pill>
          </div>
        );
      })}
    </SectionCard>
  );
}

const pendingFees = [
  { name: "Development charges", detail: "Sharma Residence · due 05 Jan", amount: "₹1,85,000" },
  { name: "Premium FSI challan", detail: "Hinjewadi IT Park · overdue 4 days", amount: "₹1,40,000", overdue: true },
  { name: "OC scrutiny fee", detail: "Saswad Complex · due 02 Jan", amount: "₹60,000" },
];

export function PendingFeesCard() {
  return (
    <SectionCard
      title="Pending fees"
      actions={
        <Link href="/admin/fees" className={linkClass}>
          All fees
        </Link>
      }
    >
      <div className="mb-2 flex items-center gap-4">
        <Ring value={feeTotals.paidPercent} size={84} label={`${feeTotals.paidPercent}% of fees paid`} />
        <div className="text-sm leading-[1.7]">
          Total <b>{feeTotals.total}</b>
          <br />
          Paid <b className="text-success">{feeTotals.paid}</b>
          <br />
          Pending <b className="text-danger">{feeTotals.outstanding}</b>
        </div>
      </div>
      {pendingFees.map((f) => (
        <div
          key={f.name}
          className="flex justify-between gap-3 border-b border-line-soft py-[9px] text-sm last:border-b-0"
        >
          <span>
            {f.name}
            <span className="block text-[12.5px] text-ink-muted">{f.detail}</span>
          </span>
          <span className={cn("font-semibold", f.overdue ? "text-danger" : "text-ink")}>
            {f.amount}
          </span>
        </div>
      ))}
    </SectionCard>
  );
}

export function WorkloadCard() {
  return (
    <SectionCard
      title="Staff workload"
      actions={
        <Link href="/admin/staff/allot" className={linkClass}>
          Allot work
        </Link>
      }
    >
      {staff.map((s) => (
        <div key={s.id} className="flex items-center gap-3 py-[9px]">
          <Avatar initials={s.initials} tone={s.tone} />
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2 text-[13.5px]">
              <span className="font-semibold">{s.name}</span>
              <span className="text-ink-muted">
                {s.done}/{s.allotted}
                {s.overdue > 0 && (
                  <>
                    {" · "}
                    <b className="text-danger">{s.overdue} overdue</b>
                  </>
                )}
              </span>
            </div>
            <Bar
              value={Math.round((s.done / s.allotted) * 100)}
              tone="info"
              height={5}
              label={`${s.name} work done`}
            />
          </div>
        </div>
      ))}
    </SectionCard>
  );
}
