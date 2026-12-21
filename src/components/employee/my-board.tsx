"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import {
  doneThisMonth,
  myBoardTasks,
  type MyBoardTask,
} from "@/lib/employee-data";
import { cn } from "@/lib/utils";

type Column = MyBoardTask["status"];

const columns: { status: Column; label: string; countClass: string }[] = [
  { status: "todo", label: "To do", countClass: "text-ink-muted" },
  {
    status: "in_progress",
    label: "In progress",
    countClass: "text-brand-hover",
  },
  { status: "done", label: "Done", countClass: "text-success" },
];

function dueText(t: MyBoardTask) {
  return t.dueToday ? "Due today" : `Due ${t.due}`;
}

function TaskCard({
  task,
  onMoveToDone,
}: {
  task: MyBoardTask;
  onMoveToDone?: () => void;
}) {
  return (
    <article className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-3.5">
      <Link
        href={`/app/tasks/${task.key}`}
        className="flex flex-col gap-2.5 text-ink no-underline hover:text-ink"
      >
        <div className="flex justify-between gap-2 text-xs">
          <span className="font-semibold text-ink-muted">
            {task.key} · {task.project}
          </span>
          <span
            className={
              task.dueToday ? "font-semibold text-danger" : "text-ink-muted"
            }
          >
            {task.status === "done" ? "Done" : dueText(task)}
          </span>
        </div>
        <span className="text-[15px] leading-[1.4] font-semibold">
          {task.title}
        </span>
        {task.progress !== undefined && (
          <div className="flex items-center gap-2">
            <div
              role="progressbar"
              aria-label={`${task.title} progress`}
              aria-valuenow={task.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 w-full rounded bg-track"
            >
              <div
                className={cn(
                  "h-2 rounded",
                  task.progress === 100 ? "bg-success-strong" : "bg-brand",
                )}
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <span className="text-[13px] font-bold">{task.progress}%</span>
          </div>
        )}
      </Link>
      {task.status !== "done" && (
        <div className="flex gap-2">
          <Link
            href="/app#log-work"
            className="flex h-10 flex-1 items-center justify-center rounded-lg border border-line-strong text-[13px] font-semibold text-ink no-underline hover:bg-page hover:text-ink"
          >
            Log work
          </Link>
          <button
            type="button"
            onClick={onMoveToDone}
            className="flex h-10 flex-1 items-center justify-center rounded-lg bg-navy text-[13px] font-semibold text-white hover:bg-navy-raised"
          >
            Move to Done
          </button>
        </div>
      )}
    </article>
  );
}

/**
 * Employee board: one column at a time (tap a tab or swipe sideways).
 * "Move to Done" works within the page only; nothing is saved yet.
 */
export function MyBoard() {
  const [tasks, setTasks] = useState(myBoardTasks);
  const [active, setActive] = useState<Column>("in_progress");
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const of = (s: Column) => tasks.filter((t) => t.status === s);
  const movedToDone = of("done");
  const count = (s: Column) =>
    s === "done" ? doneThisMonth.count + movedToDone.length : of(s).length;
  const current = columns.find((c) => c.status === active)!;
  const todo = of("todo");

  function moveToDone(key: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.key === key ? { ...t, status: "done", progress: 100 } : t,
      ),
    );
  }

  function swipe(dx: number) {
    const i = columns.findIndex((c) => c.status === active);
    const next = columns[i + (dx < 0 ? 1 : -1)];
    if (next) setActive(next.status);
  }

  return (
    <div
      className="flex flex-col gap-3.5"
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) swipe(dx);
      }}
    >
      <div
        role="tablist"
        aria-label="Board column"
        className="flex gap-1 rounded-[10px] bg-[#E4E7EC] p-1"
      >
        {columns.map((c) => {
          const selected = c.status === active;
          return (
            <button
              key={c.status}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(c.status)}
              className={cn(
                "h-11 flex-1 rounded-lg text-[13px]",
                selected
                  ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(17,24,39,0.12)]"
                  : "font-medium text-ink-muted",
              )}
            >
              {c.label}{" "}
              <span
                className={cn(
                  "text-xs",
                  selected ? c.countClass : "text-ink-muted",
                )}
              >
                {count(c.status)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 font-heading text-lg font-bold">{current.label}</h2>
        <span className="text-xs text-ink-muted lg:hidden">
          Swipe left or right for other columns
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {of(active).map((t) => (
          <TaskCard
            key={t.key}
            task={t}
            onMoveToDone={() => moveToDone(t.key)}
          />
        ))}
      </div>
      {of(active).length === 0 && active !== "done" && (
        <p className="m-0 rounded-xl border border-dashed border-line-strong p-6 text-center text-sm text-ink-muted">
          No tasks in {current.label.toLowerCase()}.
        </p>
      )}

      {active === "in_progress" && todo.length > 0 && (
        <>
          <div className="mt-1.5 flex items-center justify-between">
            <h2 className="m-0 font-heading text-lg font-bold">
              Up next in To do
            </h2>
            <button
              type="button"
              onClick={() => setActive("todo")}
              className="text-[13px] font-semibold text-brand-hover hover:text-brand-deep"
            >
              See all {todo.length}
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {todo.map((t) => (
              <Link
                key={t.key}
                href={`/app/tasks/${t.key}`}
                className="w-[150px] flex-none rounded-[10px] border border-line bg-white p-2.5 text-[13px] leading-[1.35] font-semibold text-ink no-underline hover:border-line-strong hover:text-ink"
              >
                {t.title}
                <div className="mt-1 text-[11.5px] font-normal text-ink-muted">
                  {dueText(t)}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}

      {(active === "in_progress" || active === "done") && (
        <Link
          href="/app/history"
          className="flex items-center justify-between rounded-xl border border-line bg-white p-3.5 text-ink no-underline hover:border-line-strong hover:text-ink"
        >
          <div>
            <div className="text-sm font-semibold">Done this month</div>
            <div className="text-xs text-ink-muted">
              {count("done")} tasks · {doneThisMonth.onTime} on time
            </div>
          </div>
          <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
            View
          </span>
        </Link>
      )}
    </div>
  );
}
