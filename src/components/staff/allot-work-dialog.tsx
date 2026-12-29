"use client";

import type { ReactNode } from "react";

import { DatePicker } from "@/components/kit/date-picker";
import {
  CheckRow,
  Field,
  FormGrid,
  Input,
  Select,
  Textarea,
} from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { projects } from "@/lib/data/projects";
import { staff } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

const workTypes = [
  "Drainage NOC",
  "BPA",
  "Water NOC",
  "Drawing",
  "Site visit",
  "Client meeting",
  "Fees",
  "Plinth checking",
  "OC",
];

const checklistWork = [
  "Drainage NOC · Septic tank / STP design",
  "Building plan · Indemnity bond",
  "Custom task",
];

const priorities = [
  { label: "High", cls: "text-danger has-[:checked]:border-danger accent-danger" },
  { label: "Medium", cls: "text-warn has-[:checked]:border-warn accent-warn" },
  { label: "Low", cls: "text-locked-ink has-[:checked]:border-locked-ink accent-locked-ink" },
];

/** High / Medium / Low as three bordered radio buttons. */
export function PriorityPicker({ name, defaultValue = "High" }: { name: string; defaultValue?: string }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-1.5 text-[13px] font-semibold text-ink-body">Priority</legend>
      <div className="flex gap-2">
        {priorities.map((p) => (
          <label
            key={p.label}
            className={cn(
              "flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line-strong text-sm font-semibold has-[:checked]:border-2",
              p.cls,
            )}
          >
            <input type="radio" name={name} value={p.label} defaultChecked={p.label === defaultValue} />
            {p.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** 6.4 Allot work: give a staff member a task from the checklist or a custom one. */
export function AllotWorkDialog({
  trigger,
  staffName,
}: {
  trigger: ReactNode;
  /** Pick this staff member at the start. */
  staffName?: string;
}) {
  const staffOptions = staff.map((s) => `${s.name} · ${s.role}`);
  return (
    <FormDialog
      trigger={trigger}
      title="Allot work"
      width={640}
      confirmLabel="Allot work"
      confirmFeature="Allotting work"
    >
      <FormGrid>
        <Field id="aw_staff" label="Staff member">
          <Select
            id="aw_staff"
            options={staffOptions}
            defaultValue={staffOptions.find((o) => staffName && o.startsWith(staffName))}
          />
        </Field>
        <Field id="aw_proj" label="Project">
          <Select id="aw_proj" options={projects.filter((p) => p.progress < 100).map((p) => p.name)} />
        </Field>
        <Field id="aw_from" label="Work from checklist (optional)" className="sm:col-span-2">
          <Select id="aw_from" options={checklistWork} />
        </Field>
        <Field id="aw_title" label="Work title" className="sm:col-span-2">
          <Input id="aw_title" defaultValue="Prepare STP design for Drainage NOC" />
        </Field>
        <Field id="aw_type" label="Work type">
          <Select id="aw_type" options={workTypes} />
        </Field>
        <Field id="aw_dead" label="Deadline">
          <DatePicker id="aw_dead" defaultValue="30 Dec 2026" />
        </Field>
        <PriorityPicker name="aw_priority" />
        <div className="hidden sm:block" />
        <Field id="aw_note" label="Notes / instructions" className="sm:col-span-2">
          <Textarea
            id="aw_note"
            rows={3}
            defaultValue="Use 12 KLD capacity as per occupancy load. Coordinate with Priya."
          />
        </Field>
        <CheckRow
          label="Send this work to the staff member on WhatsApp"
          className="sm:col-span-2"
        />
      </FormGrid>
    </FormDialog>
  );
}
