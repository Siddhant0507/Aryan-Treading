import Link from "next/link";
import type { ReactNode } from "react";

import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { PinIcon } from "@/components/icons";
import { Avatar, IconTile, Pill } from "@/components/kit/badges";
import { linkClass } from "@/components/kit/buttons";
import { SectionCard, StatCard } from "@/components/kit/card";
import { Bar, Ring } from "@/components/kit/progress";
import { toneText } from "@/components/kit/tone";
import type { DashboardData } from "@/lib/dashboard";
import { authorities } from "@/lib/data/authorities";
import { isOverdue, taskDue } from "@/lib/data/tasks";
import { priorityTone } from "@/lib/data/work";
import type { SavedFee } from "@/lib/fees";
import { initials } from "@/lib/initials";
import { formatRupees, shortRupees } from "@/lib/money";
import { currentStage, projectStatuses, stageStates } from "@/lib/project-options";
import { cn } from "@/lib/utils";

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const sum = (fees: SavedFee[]) => fees.reduce((n, f) => n + f.amount, 0);

/** Said inside a card that has nothing to list, or whose data couldn't be loaded. */
export function CardNote({ children }: { children: ReactNode }) {
  return <p className="m-0 py-2 text-sm text-ink-muted">{children}</p>;
}

/** What needs the admin's attention, under the greeting. */
export async function HeroSummary({ data }: { data: DashboardData }) {
  const [{ tasks }, fees] = await Promise.all([data.board, data.fees]);
  const parts: string[] = [];
  if (!("error" in tasks)) {
    const late = tasks.filter(isOverdue).length;
    if (late > 0) parts.push(`${late} overdue ${late === 1 ? "task" : "tasks"}`);
  }
  if (!("error" in fees)) {
    const unpaid = fees.filter((f) => f.status !== "Paid");
    if (unpaid.length > 0) parts.push(`${shortRupees(sum(unpaid))} in unpaid fees`);
  }
  if (parts.length > 0) return `You have ${parts.join(" and ")}.`;
  // Don't call it all clear when something couldn't be checked.
  return "error" in tasks || "error" in fees ? null : "No overdue tasks or unpaid fees.";
}

/** Four figure cards, each opening its section. */
export async function DashboardStats({ data }: { data: DashboardData }) {
  const [projects, fees, { tasks }, visits] = await Promise.all([
    data.projects,
    data.fees,
    data.board,
    data.visits,
  ]);
  const missing = { value: "–", sub: "Could not load" };

  let project = { ...missing, ring: 0 };
  if (!("error" in projects)) {
    const done = projects.filter((p) => p.status === "completed").length;
    const hold = projects.filter((p) => p.status === "hold").length;
    project = {
      value: String(projects.length),
      sub: `${projects.length - done - hold} active · ${hold} on hold · ${done} completed`,
      ring: percent(done, projects.length),
    };
  }
  let fee = { ...missing, ring: 0 };
  if (!("error" in fees)) {
    const paid = sum(fees.filter((f) => f.status === "Paid"));
    const total = sum(fees);
    fee = {
      value: shortRupees(paid),
      sub: `${shortRupees(total - paid)} unpaid`,
      ring: percent(paid, total),
    };
  }
  let work = { ...missing, ring: 0 };
  if (!("error" in tasks)) {
    const done = tasks.filter((t) => t.column === "Done").length;
    work = {
      value: `${done} of ${tasks.length}`,
      sub: `tasks done · ${tasks.filter(isOverdue).length} overdue`,
      ring: percent(done, tasks.length),
    };
  }
  const visit =
    "error" in visits
      ? missing
      : { value: String(visits.thisMonth), sub: `this month · ${visits.visits.length} in total` };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard
        href="/admin/projects"
        leading={<Ring value={project.ring} tone="success" label={`${project.ring}% of projects completed`} />}
        label="Projects"
        value={project.value}
        sub={project.sub}
      />
      <StatCard
        href="/admin/fees"
        leading={<Ring value={fee.ring} label={`${fee.ring}% of fees paid`} />}
        label="Fees paid"
        value={fee.value}
        sub={fee.sub}
      />
      <StatCard
        href="/admin/staff/allot"
        leading={<Ring value={work.ring} tone="info" label={`${work.ring}% of tasks done`} />}
        label="Staff work"
        value={work.value}
        sub={work.sub}
      />
      <StatCard
        href="/admin/site-visits"
        leading={
          <IconTile className="size-16 rounded-full">
            <PinIcon size={26} />
          </IconTile>
        }
        label="Site visits"
        value={visit.value}
        sub={visit.sub}
      />
    </div>
  );
}

/** Approval pipeline: the newest projects still running, with their stages. */
export async function PipelineCard({ data }: { data: DashboardData }) {
  const projects = await data.projects;
  if ("error" in projects) {
    return (
      <SectionCard title="Approval pipeline">
        <CardNote>{projects.error}</CardNote>
      </SectionCard>
    );
  }
  const running = projects.filter((p) => p.status !== "completed");
  const counts = authorities
    .map((a) => `${a.label} ${running.filter((p) => p.authority === a.id).length}`)
    .join(" · ");
  return (
    <SectionCard
      title="Approval pipeline"
      actions={
        <>
          <span className="text-[13px] text-ink-muted">{counts}</span>
          <Link href="/admin/projects" className={linkClass}>
            All projects
          </Link>
        </>
      }
    >
      {running.length === 0 && (
        <CardNote>
          {projects.length === 0 ? "No projects added yet." : "Every project is completed."}
        </CardNote>
      )}
      {running.slice(0, 5).map((p) => {
        const stages = stageStates(p);
        const approved = stages.filter((s) => s.state === "done").length;
        const now =
          p.status === "hold"
            ? projectStatuses.find((s) => s.value === "hold")!.label
            : (currentStage(p.stages)?.name ?? "All stages approved");
        return (
          <Link
            key={p.id}
            href={`/admin/projects/${p.id}`}
            className="block border-b border-line-soft py-3.5 text-ink no-underline last:border-b-0 hover:text-ink"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[15px] font-semibold break-words">{p.name}</div>
                <div className="text-[12.5px] break-words text-ink-muted">
                  {p.client} · {now}
                </div>
              </div>
              <div className="flex flex-none items-center gap-2">
                <AuthorityTag id={p.authority} />
                <span className="text-sm font-bold">{percent(approved, stages.length)}%</span>
              </div>
            </div>
            <StagePills stages={stages.map((s) => s.state)} names={stages.map((s) => s.name)} />
          </Link>
        );
      })}
    </SectionCard>
  );
}

/** Unfinished tasks by deadline, overdue ones first. */
export async function DeadlinesCard({ data }: { data: DashboardData }) {
  const { tasks } = await data.board;
  const open = "error" in tasks ? [] : tasks.filter((t) => t.column !== "Done");
  return (
    <SectionCard
      title="Task deadlines"
      actions={
        <Link href="/admin/task-board" className={linkClass}>
          Task board
        </Link>
      }
    >
      {"error" in tasks ? (
        <CardNote>{tasks.error}</CardNote>
      ) : (
        open.length === 0 && <CardNote>No pending tasks.</CardNote>
      )}
      {open.slice(0, 7).map((t) => {
        const due = taskDue(t);
        return (
          <div
            key={t.id}
            className="flex items-center gap-3 border-b border-line-soft py-2.5 last:border-b-0"
          >
            <span
              className={cn(
                "w-[84px] flex-none text-[12.5px] font-bold",
                due.tone === "muted" ? "text-info" : toneText[due.tone],
              )}
            >
              {due.text}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold break-words">{t.title}</div>
              <div className="text-[12.5px] break-words text-ink-muted">
                {t.project.name} · {t.who?.name ?? "Not allotted"}
              </div>
            </div>
            <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
          </div>
        );
      })}
    </SectionCard>
  );
}

export async function PendingFeesCard({ data }: { data: DashboardData }) {
  const fees = await data.fees;
  const list = "error" in fees ? [] : fees;
  // Already earliest due first, so overdue fees lead.
  const unpaid = list.filter((f) => f.status !== "Paid");
  const total = sum(list);
  const paid = total - sum(unpaid);
  return (
    <SectionCard
      title="Pending fees"
      actions={
        <Link href="/admin/fees" className={linkClass}>
          All fees
        </Link>
      }
    >
      {"error" in fees ? (
        <CardNote>{fees.error}</CardNote>
      ) : list.length === 0 ? (
        <CardNote>No fees added yet.</CardNote>
      ) : (
        <>
          <div className="mb-2 flex items-center gap-4">
            <Ring value={percent(paid, total)} size={84} label={`${percent(paid, total)}% of fees paid`} />
            <div className="text-sm leading-[1.7]">
              Total <b>{shortRupees(total)}</b>
              <br />
              Paid <b className="text-success">{shortRupees(paid)}</b>
              <br />
              Unpaid <b className="text-danger">{shortRupees(total - paid)}</b>
            </div>
          </div>
          {unpaid.length === 0 && <CardNote>Every fee is paid.</CardNote>}
          {unpaid.slice(0, 4).map((f) => (
            <div
              key={f.id}
              className="flex justify-between gap-3 border-b border-line-soft py-[9px] text-sm last:border-b-0"
            >
              <span className="min-w-0 break-words">
                {f.name}
                <span className="block text-[12.5px] text-ink-muted">
                  {f.project.name} · {f.status === "Overdue" ? "was due" : "due"} {f.due}
                </span>
              </span>
              <span
                className={cn("flex-none font-semibold", f.status === "Overdue" ? "text-danger" : "text-ink")}
              >
                {formatRupees(f.amount)}
              </span>
            </div>
          ))}
        </>
      )}
    </SectionCard>
  );
}

export async function WorkloadCard({ data }: { data: DashboardData }) {
  const { tasks, staff } = await data.board;
  return (
    <SectionCard
      title="Staff workload"
      actions={
        <Link href="/admin/staff/allot" className={linkClass}>
          Allot work
        </Link>
      }
    >
      {!staff ? (
        <CardNote>Could not load staff. Refresh the page to try again.</CardNote>
      ) : "error" in tasks ? (
        <CardNote>{tasks.error}</CardNote>
      ) : staff.length === 0 ? (
        <CardNote>No staff added yet.</CardNote>
      ) : (
        staff.map((s) => {
          const theirs = tasks.filter((t) => t.who?.id === s.id);
          const done = theirs.filter((t) => t.column === "Done").length;
          const late = theirs.filter(isOverdue).length;
          return (
            <div key={s.id} className="flex items-center gap-3 py-[9px]">
              <Avatar initials={initials(s.name)} tone="info" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2 text-[13.5px]">
                  <span className="min-w-0 font-semibold break-words">{s.name}</span>
                  <span className="flex-none text-ink-muted">
                    {theirs.length === 0 ? "No tasks" : `${done}/${theirs.length} done`}
                    {late > 0 && (
                      <>
                        {" · "}
                        <b className="text-danger">{late} overdue</b>
                      </>
                    )}
                  </span>
                </div>
                <Bar
                  value={percent(done, theirs.length)}
                  tone="info"
                  height={5}
                  label={`${s.name} work done`}
                />
              </div>
            </div>
          );
        })
      )}
    </SectionCard>
  );
}

export async function RecentVisitsCard({ data }: { data: DashboardData }) {
  const loaded = await data.visits;
  return (
    <SectionCard
      title="Recent site visits"
      actions={
        <Link href="/admin/site-visits" className={linkClass}>
          All visits
        </Link>
      }
    >
      {"error" in loaded ? (
        <CardNote>{loaded.error}</CardNote>
      ) : loaded.visits.length === 0 ? (
        <CardNote>No site visits yet.</CardNote>
      ) : (
        loaded.visits.slice(0, 4).map((v) => (
          <Link
            key={v.id}
            href="/admin/site-visits"
            className="block border-b border-line-soft py-[9px] text-ink no-underline last:border-b-0 hover:text-ink"
          >
            <div className="text-sm font-semibold break-words">
              {v.project.name} · {v.stage}
            </div>
            <div className="text-[12.5px] text-ink-muted">
              {v.date} · {v.who?.name ?? "Account removed"}
            </div>
            <div className="line-clamp-2 text-[12.5px] break-words text-ink-muted">
              {v.observations}
            </div>
          </Link>
        ))
      )}
    </SectionCard>
  );
}
