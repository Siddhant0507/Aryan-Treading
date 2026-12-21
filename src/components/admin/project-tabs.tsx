"use client";

import { useState } from "react";

import { Avatar, Pill, ThinProgress, thClass } from "@/components/admin/ui";
import { CreateTaskDialog } from "@/components/admin/dialogs";
import { people, type PersonId } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

type Stage = {
  name: string;
  assignee: string;
  due: string;
  dueLate?: boolean;
  progress: number;
  status: "done" | "in_progress" | "blocked" | "todo";
};
type Log = {
  date: string;
  who: PersonId;
  taskKey: string;
  taskTitle: string;
  note: string;
  hours: string;
  photos?: number;
};

/** Tabs on project detail: Stages and tasks / Work logs. */
export function ProjectTabs({
  projectName,
  stages,
  logs,
}: {
  projectName: string;
  stages: Stage[];
  logs: Log[];
}) {
  const [tab, setTab] = useState<"stages" | "logs">("stages");
  const tabClass = (on: boolean) =>
    cn(
      "-mb-px h-[52px] border-b-[3px] px-0 text-sm",
      on
        ? "border-brand font-semibold text-ink"
        : "border-transparent font-medium text-ink-muted hover:text-ink",
    );

  return (
    <section className="rounded-xl border border-line bg-white px-4 pb-4 sm:px-6">
      <div
        role="tablist"
        aria-label="Project sections"
        className="flex gap-6 border-b border-line"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "stages"}
          className={tabClass(tab === "stages")}
          onClick={() => setTab("stages")}
        >
          Stages and tasks
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "logs"}
          className={tabClass(tab === "logs")}
          onClick={() => setTab("logs")}
        >
          Work logs
        </button>
      </div>

      {tab === "stages" ? (
        <>
          <div className="flex items-center justify-between gap-3 pt-4 pb-2">
            <span className="text-[13px] text-ink-muted">
              {stages.length} {stages.length === 1 ? "stage" : "stages"}
            </span>
            <CreateTaskDialog projectName={projectName}>
              <button
                type="button"
                className="h-10 rounded-lg border border-line-strong bg-white px-3.5 text-[13px] font-semibold text-ink hover:bg-page"
              >
                + Add task
              </button>
            </CreateTaskDialog>
          </div>
          {stages.length === 0 ? (
            <p className="m-0 py-6 text-sm text-ink-muted">
              No stages or tasks added to this project yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className={thClass}>Stage / task</th>
                    <th className={thClass}>Assignee</th>
                    <th className={thClass}>Due</th>
                    <th className={cn(thClass, "w-40")}>Progress</th>
                    <th className={thClass}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map((s) => (
                    <tr key={s.name} className="border-t border-line-soft">
                      <td className="py-3.5 pr-3 font-semibold">{s.name}</td>
                      <td className="pr-3">{s.assignee}</td>
                      <td className={cn("pr-3", s.dueLate && "text-danger")}>
                        {s.due}
                      </td>
                      <td className="pr-3">
                        <ThinProgress
                          value={s.progress}
                          width="w-[120px]"
                          label={`${s.name} progress`}
                        />
                      </td>
                      <td>
                        <Pill status={s.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : logs.length === 0 ? (
        <p className="m-0 py-6 text-sm text-ink-muted">
          No work logged on this project yet.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0 pt-2">
          {logs.map((l, i) => (
            <li
              key={i}
              className={cn(
                "flex gap-3 py-3.5",
                i > 0 && "border-t border-line-soft",
              )}
            >
              <Avatar person={l.who} size={32} />
              <div className="flex-1">
                <div className="text-sm">
                  <b>{people[l.who].name}</b> · {l.hours} · {l.taskKey}{" "}
                  {l.taskTitle}{" "}
                  <span className="text-xs text-ink-muted">{l.date}</span>
                </div>
                <div className="text-[13px] text-ink-muted">
                  {l.note}
                  {l.photos ? ` · ${l.photos} photos` : ""}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
