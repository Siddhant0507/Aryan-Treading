"use client";

import Link from "next/link";
import { useState } from "react";

import {
  Avatar,
  PriorityIcon,
  ProjectTag,
  ThinProgress,
} from "@/components/admin/ui";
import { CreateTaskDialog } from "@/components/admin/dialogs";
import {
  boardColumns,
  boardTasks,
  getProject,
  type BoardStatus,
  type BoardTask,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

function TaskCard({ task }: { task: BoardTask }) {
  const project = getProject(task.projectId);
  return (
    <Link
      href={`/admin/tasks/${task.key}`}
      className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-white p-3.5 text-ink no-underline shadow-[0_1px_2px_rgba(17,24,39,0.05)] transition-colors hover:border-line-strong hover:text-ink"
    >
      {project && <ProjectTag label={project.short} tone={project.tag} />}
      <span className="text-sm leading-[1.4] font-semibold">{task.title}</span>
      {task.blocked && (
        <div className="rounded-md bg-warn-soft px-2 py-1.5 text-xs font-semibold text-warn">
          Blocked: {task.blocked}
        </div>
      )}
      {task.progress !== undefined && (
        <ThinProgress
          value={task.progress}
          showValue
          label={`${task.title} progress`}
        />
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <PriorityIcon priority={task.priority} />
          <span className="font-semibold">{task.key}</span>
          <span className={task.dueLate ? "text-danger" : undefined}>
            {task.due}
          </span>
        </div>
        <Avatar person={task.assignee} />
      </div>
    </Link>
  );
}

/**
 * Desktop: three columns side by side. Phone: one column at a time, picked with
 * segmented tabs (drag-and-drop comes later with dnd-kit, desktop only).
 */
export function BoardView() {
  const [active, setActive] = useState<BoardStatus>("in_progress");

  return (
    <>
      <div
        role="tablist"
        aria-label="Board columns"
        className="grid grid-cols-3 gap-1 rounded-[10px] bg-column p-1 md:hidden"
      >
        {boardColumns.map((col) => {
          const count = boardTasks.filter(
            (t) => t.status === col.status,
          ).length;
          const selected = active === col.status;
          return (
            <button
              key={col.status}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(col.status)}
              className={cn(
                "flex h-10 items-center justify-center gap-1.5 rounded-[7px] text-[13px]",
                selected
                  ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(17,24,39,0.12)]"
                  : "font-medium text-ink-muted",
              )}
            >
              {col.label}
              <span className="text-xs text-ink-muted">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="md:overflow-x-auto">
        <div className="grid items-start gap-4 md:grid-cols-[repeat(3,minmax(280px,1fr))]">
          {boardColumns.map((col) => {
            const tasks = boardTasks.filter((t) => t.status === col.status);
            return (
              <section
                key={col.status}
                aria-label={col.label}
                className={cn(
                  "min-w-0 flex-col gap-2.5 rounded-xl bg-column p-3",
                  active === col.status ? "flex" : "hidden md:flex",
                )}
              >
                <div className="flex items-center justify-between px-1 pt-1 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("size-2.5 rounded-full", col.dot)} />
                    <h2 className="m-0 text-base font-bold tracking-[0.6px] uppercase">
                      {col.label}
                    </h2>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ink-body">
                      {tasks.length}
                    </span>
                  </div>
                  {col.note && (
                    <span className="text-xs text-ink-muted">{col.note}</span>
                  )}
                </div>
                {tasks.map((task) => (
                  <TaskCard key={task.key} task={task} />
                ))}
                <CreateTaskDialog column={col.label}>
                  <button
                    type="button"
                    className="h-11 rounded-lg border border-dashed border-line-dashed bg-transparent text-[13px] font-semibold text-ink-body hover:bg-white/60"
                  >
                    + Add task
                  </button>
                </CreateTaskDialog>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
