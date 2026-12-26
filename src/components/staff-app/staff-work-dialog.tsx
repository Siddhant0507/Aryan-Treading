"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { CheckIcon } from "@/components/icons";
import { Pill } from "@/components/kit/badges";
import { buttonClass, linkClass } from "@/components/kit/buttons";
import { Field, Input, Select, Textarea } from "@/components/kit/form";
import { DialogClose, DialogComingSoonButton, FormDialog } from "@/components/shared/form-dialog";
import type { MyWork } from "@/lib/data/my-work";
import { admin } from "@/lib/data/staff";
import { priorityTone, workStatuses } from "@/lib/data/work";

/** 13.2 Desktop popup for one piece of my work: documents, status, progress and a note. */
export function StaffWorkDialog({ work: w, trigger }: { work: MyWork; trigger: ReactNode }) {
  const [pct, setPct] = useState(w.progress);
  const id = w.id;
  return (
    <FormDialog
      trigger={trigger}
      title={w.title}
      width={760}
      footer={
        <>
          <DialogClose className={buttonClass("outline")}>Cancel</DialogClose>
          <DialogComingSoonButton feature="Saving progress" variant="outline">
            Save progress
          </DialogComingSoonButton>
          <DialogComingSoonButton feature="Marking work done">
            <CheckIcon size={16} />
            Mark done
          </DialogComingSoonButton>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={priorityTone[w.priority]}>{w.priority}</Pill>
        <Pill tone={w.status === "Done" ? "success" : w.late ? "warn" : "idle"}>
          {w.when} · {w.deadline}
        </Pill>
        <Pill tone="info">{w.authority}</Pill>
      </div>
      <div className="text-[13.5px] text-ink-muted">
        {w.project} · {w.topic} · allotted by {admin.name} on {w.allotted}
      </div>
      {w.note && (
        <p className="m-0 rounded-lg bg-panel p-3 text-sm leading-[1.55]">
          <b>Instructions:</b> {w.note}
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <h3 className="mt-0 mb-1 text-base">Checklist documents</h3>
          {w.docs.map((d) => (
            <label key={d.name} className="flex min-h-9 items-center gap-2.5 text-sm">
              <input type="checkbox" defaultChecked={d.done} className="size-[18px] accent-navy" />
              {d.name}
            </label>
          ))}
          <Link href="/app/checklist" className={linkClass}>
            Open full checklist
          </Link>
        </div>
        <div className="flex flex-col gap-3.5">
          <Field id={`sw_st_${id}`} label="Status">
            <Select id={`sw_st_${id}`} options={workStatuses} defaultValue={w.status} />
          </Field>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`sw_pc_${id}`} className="text-[13px] font-semibold text-ink-body">
              Progress · {pct}%
            </label>
            <input
              id={`sw_pc_${id}`}
              type="range"
              min={0}
              max={100}
              step={10}
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              className="h-6 w-full accent-brand"
            />
          </div>
          <Field id={`sw_ref_${id}`} label="Inward / reference no.">
            <Input id={`sw_ref_${id}`} placeholder="e.g. WN/2026/881" />
          </Field>
        </div>
      </div>
      <Field id={`sw_note_${id}`} label="Note for the office">
        <Textarea id={`sw_note_${id}`} placeholder="What did you do, what is next" />
      </Field>
    </FormDialog>
  );
}
