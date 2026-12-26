"use client";

import { useState } from "react";

import { CheckIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Field, Textarea } from "@/components/kit/form";
import { ComingSoon } from "@/components/shared/coming-soon";
import type { MyWork } from "@/lib/data/my-work";

/** Document ticks, progress slider, note, and the Save / Mark done buttons. */
export function WorkProgress({ work }: { work: MyWork }) {
  const [pct, setPct] = useState(work.progress);
  return (
    <>
      <section className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-4">
        <h3 className="m-0 text-base">Checklist documents for this work</h3>
        {work.docs.map((d) => (
          <label key={d.name} className="flex min-h-9 items-center gap-2.5 text-sm">
            <input type="checkbox" defaultChecked={d.done} className="size-[18px] accent-navy" />
            {d.name}
          </label>
        ))}
      </section>
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4">
        <label htmlFor="sw_pc" className="text-[13px] font-semibold text-ink-body">
          Progress · {pct}%
        </label>
        <input
          id="sw_pc"
          type="range"
          min={0}
          max={100}
          step={10}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          className="h-6 w-full accent-brand"
        />
        <Field id="sw_note" label="Note for the office">
          <Textarea id="sw_note" placeholder="e.g. Submitted, inward no. WN/2026/881" />
        </Field>
      </section>
      <div className="grid grid-cols-2 gap-2.5">
        <ComingSoon feature="Saving progress">
          <button type="button" className={buttonClass("primary", "lg", "w-full")}>
            Save progress
          </button>
        </ComingSoon>
        <ComingSoon feature="Marking work done">
          <button type="button" className={buttonClass("outline", "lg", "w-full")}>
            <CheckIcon size={18} />
            Mark done
          </button>
        </ComingSoon>
      </div>
    </>
  );
}
