"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

const statuses = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const;

/** Status buttons and progress slider on employee task detail. Not saved yet. */
export function TaskControls({
  status: initialStatus,
  progress: initialProgress,
}: {
  status: "todo" | "in_progress" | "done";
  progress: number;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [progress, setProgress] = useState(initialProgress);

  return (
    <>
      <div>
        <div
          id="status-label"
          className="mb-1.5 text-[13px] font-semibold text-ink-body"
        >
          Status
        </div>
        <div role="group" aria-labelledby="status-label" className="flex gap-2">
          {statuses.map((s) => {
            const on = s.value === status;
            return (
              <button
                key={s.value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setStatus(s.value);
                  if (s.value === "done") setProgress(100);
                }}
                className={cn(
                  "h-11 flex-1 rounded-lg text-[13px]",
                  on
                    ? "border-2 border-brand bg-brand-soft font-semibold text-brand-deep"
                    : "border border-line-strong bg-white font-medium text-ink-body hover:bg-page",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div className="flex justify-between">
          <label
            htmlFor="task-progress"
            className="text-[13px] font-semibold text-ink-body"
          >
            Progress
          </label>
          <b className="text-sm">{progress}%</b>
        </div>
        <input
          id="task-progress"
          type="range"
          min={0}
          max={100}
          step={5}
          value={progress}
          onChange={(e) => setProgress(Number(e.target.value))}
          className="mt-1 h-8 w-full accent-brand"
        />
      </div>
    </>
  );
}
