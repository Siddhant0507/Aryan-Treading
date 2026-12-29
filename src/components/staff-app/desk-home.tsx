"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import { BoardIcon, PlusIcon } from "@/components/icons";
import { Pill } from "@/components/kit/badges";
import { buttonClass, chipClass, linkClass } from "@/components/kit/buttons";
import { SectionCard, StatCard } from "@/components/kit/card";
import { inputClass } from "@/components/kit/form";
import { HeroLines } from "@/components/kit/illustrations";
import { Bar } from "@/components/kit/progress";
import { UserText } from "@/components/shared/current-user";
import { TodayText } from "@/components/shared/today";
import { StaffWorkDialog } from "@/components/staff-app/staff-work-dialog";
import { LogVisitDialog } from "@/components/visits/log-visit-dialog";
import { docsToCollect, myProjectIds, myWork } from "@/lib/data/my-work";
import { projectById } from "@/lib/data/projects";
import { admin } from "@/lib/data/staff";
import { priorityTone, workStatuses, type WorkStatus } from "@/lib/data/work";
import { cn } from "@/lib/utils";

type Filter = "all" | "pending" | "done";

const stageLook = {
  done: "bg-success-soft text-success",
  active: "bg-info-soft text-info",
  hold: "bg-warn-soft text-warn",
  idle: "bg-segment text-ink-faint",
};
const stageShort = ["BP", "Plinth", "OC"];

/** 13.1 Staff desktop home: greeting, counts, my work list, my projects and documents to collect. */
export function DeskHome() {
  const [items, setItems] = useState(myWork);
  const [filter, setFilter] = useState<Filter>("all");
  const open = items.filter((w) => w.status !== "Done");
  const done = items.filter((w) => w.status === "Done");
  const overdue = open.filter((w) => w.when.includes("overdue")).length;
  const today = open.filter((w) => w.when === "Due today").length;
  const shown = filter === "all" ? items : filter === "done" ? done : open;
  const setStatus = (id: string, status: WorkStatus) =>
    setItems((xs) => xs.map((x) => (x.id === id ? { ...x, status } : x)));

  const chips: [Filter, string][] = [
    ["all", `All ${items.length}`],
    ["pending", `Pending ${open.length}`],
    ["done", `Done ${done.length}`],
  ];

  return (
    <main className="flex flex-col gap-6 px-10 py-8">
      <section className="relative flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-[14px] bg-navy px-7 py-6 text-white">
        <HeroLines />
        <div className="relative">
          <div className="text-[13px] text-brand-light"><TodayText style="long" /></div>
          <h1 className="mt-1 mb-0 text-[32px] text-white">Welcome, <UserText field="firstName" /></h1>
          <p className="mt-1.5 mb-0 text-[15px] text-navy-text">
            {overdue} works are overdue and {today} is due today.
          </p>
        </div>
        <LogVisitDialog
          trigger={
            <button type="button" className={buttonClass("gold", "md", "relative")}>
              <PlusIcon size={16} />
              Log site visit
            </button>
          }
        />
      </section>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Allotted to me" value={items.length} />
        <StatCard label="In progress" value={items.filter((w) => w.status === "In progress").length} valueClass="text-info" />
        <StatCard label="Overdue" value={overdue} valueClass="text-danger" />
        <StatCard label="Done this month" value={done.length} valueClass="text-success" />
      </div>

      <SectionCard
        title="My work"
        actions={
          <>
            <span className="text-[13px] text-ink-muted">Allotted by {admin.name}</span>
            <Link href="/app/task-board" className={buttonClass("outline", "sm")}>
              <BoardIcon size={16} />
              Board view
            </Link>
          </>
        }
      >
        <div role="group" aria-label="Show work" className="mb-2 flex flex-wrap gap-2">
          {chips.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={chipClass(filter === id)}>
              {label}
            </button>
          ))}
        </div>
        {shown.map((w) => (
          <div
            key={w.id}
            className="grid grid-cols-[minmax(0,1fr)_160px_200px_150px] items-center gap-4 border-t border-line-soft py-3.5"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StaffWorkDialog
                  work={w}
                  trigger={
                    <button type="button" className="text-left text-[14.5px] font-semibold text-ink hover:underline">
                      {w.title}
                    </button>
                  }
                />
                <Pill tone={priorityTone[w.priority]}>{w.priority}</Pill>
              </div>
              <div className="mt-0.5 text-[12.5px] text-ink-muted">
                {w.project} · {w.topic}
                {w.note && ` · ${w.note}`}
              </div>
            </div>
            <div className="text-[13px]">
              Deadline {w.deadline}
              <div className={cn(w.late ? "font-bold text-danger" : w.status === "Done" ? "font-semibold text-success" : "text-ink-muted")}>
                {w.when}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Bar value={w.progress} tone={w.status === "Done" ? "success" : "info"} label={`${w.title} progress`} className="flex-1" />
              <span className="text-[12.5px]">{w.progress}%</span>
            </div>
            <select
              aria-label={`Status of ${w.title}`}
              value={w.status}
              onChange={(e) => setStatus(w.id, e.target.value as WorkStatus)}
              className={cn(inputClass, "h-9 text-[13px]")}
            >
              {workStatuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </SectionCard>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
        <SectionCard title="My projects" actions={<Link href="/app/projects" className={linkClass}>All projects</Link>}>
          {myProjectIds.map((id) => {
            const p = projectById(id)!;
            return (
              <Link key={id} href={`/app/projects/${id}`} className="block border-b border-line-soft py-3 text-ink no-underline last:border-b-0 hover:text-ink">
                <div className="mb-1.5 flex justify-between gap-2">
                  <b className="text-sm">{p.name}</b>
                  <AuthorityTag id={p.authority} />
                </div>
                <div className="flex gap-1">
                  {p.stages.map((s, i) => (
                    <div key={i} className={cn("flex-1 rounded-md px-2 py-[5px] text-center text-xs font-semibold whitespace-nowrap", stageLook[s])}>
                      {s === "done" ? `✓ ${stageShort[i]}` : stageShort[i]}
                    </div>
                  ))}
                </div>
              </Link>
            );
          })}
        </SectionCard>
        <SectionCard title="Documents to collect" actions={<Link href="/app/checklist" className={linkClass}>Checklist</Link>}>
          {docsToCollect.map((d) => (
            <Link
              key={d.name}
              href="/app/checklist"
              className="flex items-center justify-between gap-2 border-b border-line-soft py-2.5 text-[13.5px] text-ink no-underline last:border-b-0 hover:text-ink"
            >
              <span>
                {d.name}
                <span className="block text-[12.5px] text-ink-muted">{d.where}</span>
              </span>
              <Pill tone={d.status === "Missing" ? "danger" : "locked"}>{d.status}</Pill>
            </Link>
          ))}
        </SectionCard>
      </div>
    </main>
  );
}
