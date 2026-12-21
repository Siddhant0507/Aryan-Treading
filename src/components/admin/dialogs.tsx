"use client";

import type { ReactNode } from "react";

import { FormSelect } from "@/components/admin/form-select";
import { Avatar, inputClass, outlineButton } from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import {
  CheckRow,
  DialogField as Field,
  FormDialog,
} from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  departments,
  employees,
  people,
  projects,
  stageTemplates,
  type BoardTask,
  type PersonId,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const textareaClass =
  "min-h-[86px] rounded-lg border-line-strong bg-white px-3 py-2.5 text-sm leading-normal md:text-sm placeholder:text-ink-muted/80";
const projectTypes = ["Metro", "Infrastructure", "Industrial", "Commercial"];
const assignees = [
  "Ramesh Patil",
  "Anita Desai",
  "Suresh Yadav",
  "Vikram Singh",
  "Kiran More",
];

/* ---------- 3.2 New project ---------- */

export function NewProjectDialog({ children }: { children: ReactNode }) {
  return (
    <FormDialog
      trigger={children}
      title="New project"
      width={680}
      confirmLabel="Create project"
      confirmFeature="Creating projects"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="np-name" label="Project name" className="sm:col-span-2">
          <Input
            id="np-name"
            placeholder="e.g. Pedestrian foot overbridge"
            className={inputClass}
          />
        </Field>
        <Field
          id="np-customer"
          label="Customer / company"
          className="sm:col-span-2"
        >
          <Input
            id="np-customer"
            placeholder="e.g. Municipal Corporation, Ward 9"
            className={inputClass}
          />
        </Field>
        <Field id="np-type" label="Type">
          <FormSelect id="np-type" options={projectTypes} />
        </Field>
        <Field id="np-po" label="PO / contract no.">
          <Input id="np-po" placeholder="e.g. PO 4520" className={inputClass} />
        </Field>
        <Field id="np-start" label="Start date">
          <Input
            id="np-start"
            placeholder="DD MMM YYYY"
            className={inputClass}
          />
        </Field>
        <Field id="np-target" label="Target date">
          <Input
            id="np-target"
            placeholder="DD MMM YYYY"
            className={inputClass}
          />
        </Field>
        <Field id="np-contact" label="Contact person">
          <Input
            id="np-contact"
            placeholder="e.g. Mr. Shinde"
            className={inputClass}
          />
        </Field>
        <Field id="np-phone" label="Customer phone">
          <Input
            id="np-phone"
            type="tel"
            defaultValue="+91 "
            placeholder="with country code"
            className={inputClass}
          />
        </Field>
        <Field id="np-email" label="Customer email" className="sm:col-span-2">
          <Input
            id="np-email"
            type="email"
            placeholder="name@company.com"
            className={inputClass}
          />
        </Field>
        <Field id="np-stages" label="Stages" className="sm:col-span-2">
          <FormSelect
            id="np-stages"
            options={stageTemplates.map((t) =>
              t.id === "blank" ? "Blank, I will add stages" : t.label,
            )}
          />
        </Field>
      </div>
    </FormDialog>
  );
}

/* ---------- 5.2 Create task ---------- */

export function CreateTaskDialog({
  children,
  projectName,
  column,
}: {
  children: ReactNode;
  /** Preselects the project, e.g. when opened from a project page. */
  projectName?: string;
  /** Preselects the board column the task goes into. */
  column?: "To do" | "In progress" | "Done";
}) {
  return (
    <FormDialog
      trigger={children}
      title="Create task"
      width={660}
      confirmLabel="Create task"
      confirmFeature="Creating tasks"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="ct-title" label="Task title" className="sm:col-span-2">
          <Input
            id="ct-title"
            placeholder="e.g. Gusset plates for trusses T7 to T12"
            className={inputClass}
          />
        </Field>
        <Field id="ct-project" label="Project" className="sm:col-span-2">
          <FormSelect
            id="ct-project"
            options={projects
              .filter((p) => p.status !== "completed")
              .map((p) => p.name)}
            defaultValue={projectName}
          />
        </Field>
        <Field id="ct-assignee" label="Assignee">
          <FormSelect id="ct-assignee" options={assignees} />
        </Field>
        <Field id="ct-priority" label="Priority">
          <FormSelect id="ct-priority" options={["High", "Medium", "Low"]} />
        </Field>
        <Field id="ct-column" label="Column">
          <FormSelect
            id="ct-column"
            options={["To do", "In progress", "Done"]}
            defaultValue={column}
          />
        </Field>
        <Field id="ct-hours" label="Estimated hours">
          <Input
            id="ct-hours"
            inputMode="decimal"
            placeholder="e.g. 24"
            className={inputClass}
          />
        </Field>
        <Field id="ct-start" label="Start date">
          <Input
            id="ct-start"
            placeholder="DD MMM YYYY"
            className={inputClass}
          />
        </Field>
        <Field id="ct-due" label="Due date">
          <Input id="ct-due" placeholder="DD MMM YYYY" className={inputClass} />
        </Field>
        <Field id="ct-desc" label="Description" className="sm:col-span-2">
          <Textarea
            id="ct-desc"
            rows={3}
            placeholder="Drawing no., material, special instructions"
            className={textareaClass}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <ComingSoon feature="Attachments">
            <Button
              variant="outline"
              className={cn(outlineButton, "border-dashed")}
            >
              + Attach drawing
            </Button>
          </ComingSoon>
          <span className="text-[13px] text-ink-muted">
            PDF, image or Excel
          </span>
        </div>
        <CheckRow
          label="Notify the assignee on WhatsApp"
          className="sm:col-span-2"
        />
      </div>
    </FormDialog>
  );
}

/* ---------- 5.4 Delete task ---------- */

export function DeleteTaskDialog({
  children,
  task,
  logCount,
}: {
  children: ReactNode;
  task: BoardTask;
  logCount: number;
}) {
  const logs =
    logCount === 0
      ? "It has no work logs."
      : `Its ${logCount} work log${logCount === 1 ? "" : "s"} stay${logCount === 1 ? "s" : ""} in the Work logs report.`;
  return (
    <FormDialog
      trigger={children}
      title={`Delete ${task.key}?`}
      width={460}
      confirmLabel="Delete task"
      confirmFeature="Deleting tasks"
      danger
    >
      <p className="m-0 text-[15px] leading-relaxed text-ink-body">
        &ldquo;{task.title}&rdquo; and its checklist will be deleted. {logs}{" "}
        This can&apos;t be undone.
      </p>
    </FormDialog>
  );
}

/* ---------- 6.2 Add employee ---------- */

function RoleOption({
  name,
  value,
  title,
  note,
  defaultChecked,
}: {
  name: string;
  value: string;
  title: string;
  note: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-lg border border-line-strong px-3.5 py-2 text-sm has-checked:border-2 has-checked:border-brand">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="accent-brand"
      />
      <span>
        <b className="font-semibold">{title}</b>
        <br />
        <span className="text-xs text-ink-muted">{note}</span>
      </span>
    </label>
  );
}

export function AddEmployeeDialog({ children }: { children: ReactNode }) {
  return (
    <FormDialog
      trigger={children}
      title="Add employee"
      description="They can sign in with their mobile number."
      width={620}
      confirmLabel="Add employee"
      confirmFeature="Adding employees"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="ae-name" label="Full name" className="sm:col-span-2">
          <Input
            id="ae-name"
            placeholder="e.g. Sunil Jadhav"
            className={inputClass}
          />
        </Field>
        <Field id="ae-designation" label="Designation">
          <Input
            id="ae-designation"
            placeholder="e.g. Fitter"
            className={inputClass}
          />
        </Field>
        <Field id="ae-department" label="Department">
          <FormSelect id="ae-department" options={departments} />
        </Field>
        <Field id="ae-mobile" label="Mobile number">
          <Input
            id="ae-mobile"
            type="tel"
            defaultValue="+91 "
            placeholder="used to log in"
            className={inputClass}
          />
        </Field>
        <Field id="ae-email" label="Email (optional)">
          <Input
            id="ae-email"
            type="email"
            placeholder="name@aryantreadings.in"
            className={inputClass}
          />
        </Field>
        <Field id="ae-joined" label="Joining date">
          <Input
            id="ae-joined"
            placeholder="DD MMM YYYY"
            className={inputClass}
          />
        </Field>
        <Field id="ae-id" label="Employee ID">
          <Input id="ae-id" defaultValue="AT-0151" className={inputClass} />
        </Field>
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0 sm:col-span-2">
          <legend className="mb-1.5 text-[13px] font-semibold text-ink-body">
            Role
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <RoleOption
              name="ae-role"
              value="employee"
              title="Employee"
              note="Own tasks and work logs"
              defaultChecked
            />
            <RoleOption
              name="ae-role"
              value="admin"
              title="Admin"
              note="Everything, incl. customers"
            />
          </div>
        </fieldset>
      </div>
    </FormDialog>
  );
}

/* ---------- 6.3 Edit employee ---------- */

export function EditEmployeeDialog({
  children,
  id,
}: {
  children: ReactNode;
  id: PersonId;
}) {
  const e = employees.find((x) => x.id === id);
  const p = people[id];
  if (!e) return <>{children}</>;
  const facts = [e.employeeId, e.joined, `Last log ${e.lastLog.toLowerCase()}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <FormDialog
      trigger={children}
      title="Edit employee"
      width={620}
      confirmLabel="Save changes"
      confirmFeature="Editing employees"
    >
      <div className="flex items-center gap-3.5 pb-1">
        <Avatar person={id} size={52} />
        <div>
          <div className="text-base font-semibold">{p.name}</div>
          <div className="text-[13px] text-ink-muted">{facts}</div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="ee-name" label="Full name">
          <Input id="ee-name" defaultValue={p.name} className={inputClass} />
        </Field>
        <Field id="ee-designation" label="Designation">
          <Input
            id="ee-designation"
            defaultValue={e.designation}
            className={inputClass}
          />
        </Field>
        <Field id="ee-department" label="Department">
          <FormSelect
            id="ee-department"
            options={departments}
            defaultValue={e.department}
          />
        </Field>
        <Field id="ee-mobile" label="Mobile number">
          <Input
            id="ee-mobile"
            type="tel"
            defaultValue={e.phone}
            className={inputClass}
          />
        </Field>
        <Field id="ee-role" label="Role">
          <FormSelect id="ee-role" options={["Employee", "Admin"]} />
        </Field>
        <Field id="ee-email" label="Email">
          <Input
            id="ee-email"
            type="email"
            defaultValue={e.email}
            placeholder="name@aryantreadings.in"
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-col rounded-[10px] border border-line">
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <div>
            <div className="text-sm font-semibold">Reset password</div>
            <div className="text-xs text-ink-muted">
              Sends a new temporary password on WhatsApp
            </div>
          </div>
          <ComingSoon feature="Password reset">
            <Button variant="outline" className={outlineButton}>
              Reset
            </Button>
          </ComingSoon>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line-soft px-3.5 py-3">
          <div>
            <div className="text-sm font-semibold text-danger">
              {e.active ? "Deactivate employee" : "Reactivate employee"}
            </div>
            <div className="text-xs text-ink-muted">
              {e.active
                ? "They can't sign in. Their logs stay in reports."
                : "They can sign in again with their mobile number."}
            </div>
          </div>
          <ComingSoon
            feature={
              e.active ? "Deactivating employees" : "Reactivating employees"
            }
          >
            <Button
              variant="outline"
              className={cn(
                outlineButton,
                "border-[#F1B5AE] text-danger hover:text-danger",
              )}
            >
              {e.active ? "Deactivate" : "Reactivate"}
            </Button>
          </ComingSoon>
        </div>
      </div>
    </FormDialog>
  );
}
