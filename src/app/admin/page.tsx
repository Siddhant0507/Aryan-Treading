import type { Metadata } from "next";
import Link from "next/link";

import { ComingSoon } from "@/components/shared/coming-soon";
import { ProgressBar } from "@/components/shared/progress-bar";
import { StatusPill } from "@/components/shared/status-pill";
import { Button } from "@/components/ui/button";
import {
  adminStats,
  adminUser,
  overdueAndBlocked,
  projectProgress,
  teamThisWeek,
  today,
  todaysLogs,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const card = "rounded-xl border border-line bg-white";
const avatarTone = {
  info: "bg-info-soft text-info",
  peach: "bg-peach text-brand-deep",
  success: "bg-success-soft text-success",
} as const;

export default function AdminDashboardPage() {
  return (
    <main className="flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
      {/* Greeting and quick actions */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[13px] text-ink-muted">{today.long}</p>
          <h1 className="m-0 text-[28px] font-bold sm:text-[34px]">
            Good afternoon, {adminUser.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <ComingSoon feature="Add employee">
            <Button
              variant="outline"
              className="h-11 rounded-lg border-line-strong bg-white px-[18px] text-sm font-semibold text-ink hover:bg-page"
            >
              Add employee
            </Button>
          </ComingSoon>
          <ComingSoon feature="New project">
            <Button className="h-11 rounded-lg bg-brand px-[18px] text-sm font-semibold text-white hover:bg-brand-hover">
              + New project
            </Button>
          </ComingSoon>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {adminStats.map((s) => (
          <div key={s.label} className={cn(card, "p-4 sm:p-5")}>
            <div className="text-[13px] text-ink-muted">{s.label}</div>
            <div
              className={cn(
                "mt-1.5 font-heading text-[30px] leading-tight font-bold sm:text-4xl",
                s.tone === "danger" && "text-danger",
              )}
            >
              {s.value}
            </div>
            <div
              className={cn(
                "text-xs",
                s.tone === "danger" ? "text-danger" : "text-ink-muted",
              )}
            >
              {s.note}
            </div>
          </div>
        ))}
      </div>

      {/* Project progress */}
      <section className={cn(card, "p-5 sm:p-6")}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="m-0 text-[22px] font-bold">Project progress</h2>
          <ComingSoon feature="Projects">
            <Link href="/admin/projects" className="text-sm font-semibold">
              View all projects
            </Link>
          </ComingSoon>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projectProgress.map((p) => (
            <ComingSoon key={p.id} feature="Project detail">
              <Link
                href={`/admin/projects/${p.id}`}
                className="block rounded-[10px] border border-line p-[18px] text-ink no-underline transition-colors hover:border-line-strong hover:text-ink"
              >
                <div className="flex justify-between gap-2">
                  <StatusPill status={p.status} />
                  <span className="text-xs text-ink-muted">{p.due}</span>
                </div>
                <div className="mt-3 text-[15px] font-semibold">{p.name}</div>
                <div className="mt-0.5 text-[13px] text-ink-muted">
                  {p.customer}
                </div>
                <ProgressBar
                  value={p.progress}
                  label={`${p.name} progress`}
                  className="mt-4"
                />
                <div className="mt-2 text-xs text-ink-muted">{p.footnote}</div>
              </Link>
            </ComingSoon>
          ))}
        </div>
      </section>

      {/* Overdue and blocked + Today's work logs */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className={cn(card, "p-5 sm:p-6")}>
          <h2 className="mb-3 text-[22px] font-bold">Overdue and blocked</h2>
          <ul className="flex flex-col">
            {overdueAndBlocked.map((item, i) => (
              <li
                key={item.title}
                className={cn(
                  "flex justify-between gap-3 py-3",
                  i < overdueAndBlocked.length - 1 &&
                    "border-b border-line-soft",
                )}
              >
                <div>
                  <div className="text-sm font-semibold">{item.title}</div>
                  <div className="text-xs text-ink-muted">{item.meta}</div>
                </div>
                <span
                  className={cn(
                    "text-xs font-semibold whitespace-nowrap",
                    item.tone === "danger" ? "text-danger" : "text-warn",
                  )}
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={cn(card, "p-5 sm:p-6")}>
          <h2 className="mb-3 text-[22px] font-bold">Today&apos;s work logs</h2>
          <ul className="flex flex-col">
            {todaysLogs.map((log, i) => (
              <li
                key={log.name}
                className={cn(
                  "flex gap-3 py-3",
                  i < todaysLogs.length - 1 && "border-b border-line-soft",
                )}
              >
                <div
                  className={cn(
                    "flex size-8 flex-none items-center justify-center rounded-full text-xs font-semibold",
                    avatarTone[log.avatar],
                  )}
                >
                  {log.initials}
                </div>
                <div className="flex-1">
                  <div className="text-sm">
                    <b>{log.name}</b> · {log.hours} · {log.task}
                  </div>
                  <div className="text-[13px] text-ink-muted">{log.note}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Team this week */}
      <section className={cn(card, "p-5 sm:p-6")}>
        <h2 className="mb-3 text-[22px] font-bold">Team this week</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs tracking-[0.5px] text-ink-muted uppercase">
                <th className="py-2 font-semibold">Employee</th>
                <th className="py-2 font-semibold">Role</th>
                <th className="py-2 font-semibold">Open tasks</th>
                <th className="py-2 font-semibold">Done</th>
                <th className="py-2 font-semibold">Hours</th>
                <th className="py-2 font-semibold">Last log</th>
              </tr>
            </thead>
            <tbody>
              {teamThisWeek.map((m) => (
                <tr key={m.name} className="border-t border-line-soft">
                  <td className="py-3 font-semibold">{m.name}</td>
                  <td className="text-ink-muted">{m.role}</td>
                  <td>{m.open}</td>
                  <td>{m.done}</td>
                  <td>{m.hours}</td>
                  <td className={m.lastLogLate ? "text-danger" : undefined}>
                    {m.lastLog}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
