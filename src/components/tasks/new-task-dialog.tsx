"use client";

import { Suspense, useId, useState, type ReactNode } from "react";

import { createTask } from "@/app/task-actions";
import { Avatar } from "@/components/kit/badges";
import { DatePicker } from "@/components/kit/date-picker";
import { Dropdown } from "@/components/kit/dropdown";
import { CheckRow, Field, FormGrid, Input, Textarea } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import { useBoardOptions } from "@/components/tasks/board-options";
import { ChecklistEditor } from "@/components/tasks/checklist-editor";
import { priorities, type BoardColumn, type ChecklistItem } from "@/lib/data/tasks";
import { initials } from "@/lib/initials";

const plain = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

/** Placeholder: why there is nothing to pick, or what to pick. */
const emptyText = (list: unknown[] | null, what: string) =>
  !list ? `Could not load ${what}` : list.length === 0 ? `No ${what} added yet` : "Choose one";

/** Project and, for the admin, its stage or NOC and who does the task. */
function ProjectAndStaffFields({
  id,
  admin,
  assignee,
}: {
  id: string;
  admin: boolean;
  assignee?: string;
}) {
  const { staff, projects } = useBoardOptions();
  const [projectId, setProjectId] = useState("");
  const topics = projects?.find((p) => p.id === projectId)?.topics ?? [];
  return (
    <>
      <Field id={`${id}p`} label="Project">
        <Dropdown
          id={`${id}p`}
          name="project_id"
          placeholder={emptyText(projects, "projects")}
          disabled={!projects?.length}
          options={(projects ?? []).map((p) => ({ value: p.id, label: p.name }))}
          onChange={setProjectId}
        />
      </Field>
      {admin && (
        <>
          <Field id={`${id}s`} label="Stage or NOC (optional)">
            <Dropdown
              key={projectId}
              id={`${id}s`}
              name="topic"
              placeholder={projectId ? "Choose a stage or NOC" : "Choose a project first"}
              disabled={topics.length === 0}
              options={plain(topics)}
            />
          </Field>
          <Field id={`${id}a`} label="Allot to">
            <Dropdown
              id={`${id}a`}
              name="assigned_to"
              defaultValue={assignee}
              placeholder={emptyText(staff, "staff")}
              disabled={!staff?.length}
              options={(staff ?? []).map((s) => ({
                value: s.id,
                label: s.name,
                detail: s.designation,
                icon: <Avatar initials={initials(s.name)} tone="info" size={28} />,
              }))}
            />
          </Field>
        </>
      )}
    </>
  );
}

function ChecklistField() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  return (
    <div className="flex flex-col gap-1.5 sm:col-span-2">
      <div className="text-[13px] font-semibold text-ink-body">Checklist items</div>
      <input type="hidden" name="checklist" value={JSON.stringify(items)} />
      <ChecklistEditor items={items} onChange={setItems} />
    </div>
  );
}

/** 6.7 Allot a task to the board (admin), or 9.5 add one for yourself (staff). */
export function NewTaskDialog({
  trigger,
  column = "To do",
  assignee,
}: {
  trigger: ReactNode;
  /** Column picked at the start. */
  column?: BoardColumn;
  /** Staff member picked at the start. */
  assignee?: string;
}) {
  const { admin } = useWorkspace();
  const id = useId();
  return (
    <ActionDialog
      trigger={trigger}
      title={admin ? "Allot a task" : "Add a task for yourself"}
      description={admin ? "It lands on the board that you and your staff share." : undefined}
      width={admin ? 680 : 640}
      confirmLabel="Add to board"
      pendingLabel="Adding…"
      action={createTask}
    >
      <FormGrid>
        <Field id={`${id}t`} label="Task" className="sm:col-span-2">
          <Input
            id={`${id}t`}
            name="title"
            required
            maxLength={200}
            autoComplete="off"
            placeholder="e.g. Collect Fire NOC letter"
          />
        </Field>
        <Suspense
          fallback={
            <Field id={`${id}p`} label="Project">
              <Dropdown id={`${id}p`} options={[]} placeholder="Loading projects…" disabled />
            </Field>
          }
        >
          <ProjectAndStaffFields id={id} admin={admin} assignee={assignee} />
        </Suspense>
        <Field id={`${id}c`} label="Column">
          <Dropdown
            id={`${id}c`}
            name="column"
            options={plain(["To do", "In progress"])}
            defaultValue={column}
          />
        </Field>
        <Field id={`${id}pr`} label="Priority">
          <Dropdown id={`${id}pr`} name="priority" options={plain(priorities)} defaultValue="Medium" />
        </Field>
        <Field id={`${id}d`} label="Deadline">
          <DatePicker id={`${id}d`} name="deadline" />
        </Field>
        <Field id={`${id}n`} label="Task description" className="sm:col-span-2">
          <Textarea
            id={`${id}n`}
            name="notes"
            rows={3}
            maxLength={2000}
            placeholder={admin ? "What to carry, whom to meet" : "What is needed"}
          />
        </Field>
        <ChecklistField />
      </FormGrid>
      {admin ? (
        <CheckRow
          label="Send the task to the staff member on WhatsApp (coming soon)"
          defaultChecked={false}
          disabled
        />
      ) : (
        <p className="m-0 text-[13px] text-ink-muted">
          The task is allotted to you, and the admin can see it on the board.
        </p>
      )}
    </ActionDialog>
  );
}
