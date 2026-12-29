"use client";

import { useId, useState, type ReactNode } from "react";

import { CheckIcon } from "@/components/icons";
import { DatePicker } from "@/components/kit/date-picker";
import { CheckRow, Field, FormGrid, Input, Select, Textarea } from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import { projects } from "@/lib/data/projects";
import { staff } from "@/lib/data/staff";
import type { BoardColumn } from "@/lib/data/tasks";

const stageItems = [
  "Building permission · Water NOC",
  "Building permission · Drainage NOC",
  "Building permission · Fire NOC",
  "Plinth checking · Set Back Certificate",
  "Occupancy certificate",
];
const startItems = ["Application form", "Supporting documents", "Inward receipt"];

/** The usual checklist, plus rows the admin adds. */
function ChecklistItems() {
  const [extra, setExtra] = useState(0);
  return (
    <div className="flex flex-col items-start gap-1.5 sm:col-span-2">
      <div className="text-[13px] font-semibold text-ink-body">Checklist items</div>
      {startItems.map((name) => (
        <div key={name} className="flex items-center gap-2 text-sm">
          <CheckIcon size={15} className="text-[#8A8F96]" />
          {name}
        </div>
      ))}
      {Array.from({ length: extra }, (_, i) => (
        <Input key={i} autoFocus aria-label={`New checklist item ${i + 1}`} placeholder="Item name" />
      ))}
      <button
        type="button"
        onClick={() => setExtra((n) => n + 1)}
        className="py-1 text-[13px] font-semibold text-brand-hover hover:underline"
      >
        + Add item
      </button>
    </div>
  );
}

/** 6.7 Allot a task to the board (admin), or 9.5 add one for yourself (staff). */
export function NewTaskDialog({
  trigger,
  column = "To do",
}: {
  trigger: ReactNode;
  /** Column picked at the start. */
  column?: BoardColumn;
}) {
  const { admin } = useWorkspace();
  const id = useId();
  return (
    <FormDialog
      trigger={trigger}
      title={admin ? "Allot a task" : "Add a task for yourself"}
      description={
        admin ? "It lands on the board and on the staff member's My work page." : undefined
      }
      width={admin ? 680 : 640}
      confirmLabel="Add to board"
      confirmFeature="Adding tasks"
    >
      <FormGrid>
        <Field id={`${id}t`} label="Task" className="sm:col-span-2">
          <Input id={`${id}t`} placeholder="e.g. Collect Fire NOC letter" />
        </Field>
        <Field id={`${id}p`} label="Project">
          <Select id={`${id}p`} options={projects.map((p) => p.name)} />
        </Field>
        {admin && (
          <>
            <Field id={`${id}s`} label="Stage and item">
              <Select id={`${id}s`} options={stageItems} />
            </Field>
            <Field id={`${id}a`} label="Allot to">
              <Select id={`${id}a`} options={staff.map((s) => s.name)} />
            </Field>
          </>
        )}
        <Field id={`${id}c`} label="Column">
          <Select id={`${id}c`} options={["To do", "In progress"]} defaultValue={column} />
        </Field>
        <Field id={`${id}pr`} label="Priority">
          <Select id={`${id}pr`} options={["High", "Medium", "Low"]} />
        </Field>
        <Field id={`${id}d`} label="Deadline">
          <DatePicker id={`${id}d`} />
        </Field>
        <Field id={`${id}n`} label={admin ? "Notes for staff" : "Notes"} className="sm:col-span-2">
          <Textarea
            id={`${id}n`}
            rows={3}
            placeholder={admin ? "What to carry, whom to meet" : "What is needed"}
          />
        </Field>
        {admin && <ChecklistItems />}
      </FormGrid>
      {admin ? (
        <CheckRow label="Send the task to the staff member on WhatsApp" />
      ) : (
        <p className="m-0 text-[13px] text-ink-muted">
          The task is allotted to you. The admin sees it on the board at once.
        </p>
      )}
    </FormDialog>
  );
}
