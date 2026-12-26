"use client";

import Link from "next/link";
import { useState } from "react";

import { Pill } from "@/components/kit/badges";
import { chipClass } from "@/components/kit/buttons";
import { Bar } from "@/components/kit/progress";
import { myWork } from "@/lib/data/my-work";
import { priorityTone } from "@/lib/data/work";
import { cn } from "@/lib/utils";

/** Pending / Done switch and the work cards. */
export function MyWorkList() {
  const [showDone, setShowDone] = useState(false);
  const pending = myWork.filter((w) => w.status !== "Done");
  const done = myWork.filter((w) => w.status === "Done");
  const list = showDone ? done : pending;

  return (
    <>
      <div role="group" aria-label="Show work" className="flex gap-2">
        <button type="button" aria-pressed={!showDone} onClick={() => setShowDone(false)} className={chipClass(!showDone)}>
          Pending {pending.length}
        </button>
        <button type="button" aria-pressed={showDone} onClick={() => setShowDone(true)} className={chipClass(showDone)}>
          Done {done.length}
        </button>
      </div>
      {list.map((w) => (
        <Link
          key={w.id}
          href={`/app/work/${w.id}`}
          className="flex flex-col gap-2 rounded-xl border border-line bg-white p-3.5 text-ink no-underline hover:border-line-strong hover:text-ink"
        >
          <div className="flex justify-between gap-2">
            <b className="text-[15px]">{w.title}</b>
            <Pill tone={priorityTone[w.priority]}>{w.priority}</Pill>
          </div>
          <div className="text-[13px] text-ink-muted">
            {w.project.split(",")[0].replace(" Phase 2", "")} · {w.topic}
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "text-[13px] whitespace-nowrap",
                w.late ? "font-bold text-danger" : w.status === "Done" ? "font-semibold text-success" : "text-ink-muted",
              )}
            >
              {w.when}
            </span>
            <Bar value={w.progress} tone={w.status === "Done" ? "success" : "info"} label={`${w.title} progress`} className="flex-1" />
            <span className="text-[12.5px]">{w.progress}%</span>
          </div>
        </Link>
      ))}
    </>
  );
}
