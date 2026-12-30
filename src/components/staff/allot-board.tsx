"use client";

import { Suspense, useState } from "react";

import { deleteTask } from "@/app/task-actions";
import { EditIcon, TrashIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Dropdown } from "@/components/kit/dropdown";
import { Bar } from "@/components/kit/progress";
import { toneText } from "@/components/kit/tone";
import { ActionDialog } from "@/components/shared/action-dialog";
import { useBoardOptions } from "@/components/tasks/board-options";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { useTasks } from "@/components/tasks/use-tasks";
import { boardColumns, taskDue, type BoardColumn, type BoardTask } from "@/lib/data/tasks";
import { priorityTone } from "@/lib/data/work";
import { initials } from "@/lib/initials";
import { cn } from "@/lib/utils";

/** Filter value for "All staff", "All projects" and "All statuses". */
const all = "all";
/** Group of tasks whose staff account is gone. */
const nobody = "nobody";

const outlined = "border border-line bg-white";
const statusOptions = boardColumns.map((c) => ({ value: c, label: c }));
const groupOf = (t: BoardTask) => t.who?.id ?? nobody;

function WorkRow({
  task: t,
  onMove,
  onEdit,
}: {
  task: BoardTask;
  onMove: (column: BoardColumn) => void;
  onEdit: () => void;
}) {
  const due = taskDue(t);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_36px_36px] items-center gap-3 border-t border-line-soft py-3 md:grid-cols-[minmax(0,1fr)_150px_150px_36px_36px]">
      <div className="col-span-3 min-w-0 md:col-span-1">
        <div className="flex flex-wrap items-center gap-2">
          <b className={cn("text-sm break-words", t.column === "Done" && "text-ink-muted line-through")}>
            {t.title}
          </b>
          <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
        </div>
        <div className="mt-0.5 text-[12.5px] break-words text-ink-muted">
          {[t.project.name, t.topic].filter(Boolean).join(" · ")}
        </div>
      </div>
      <div className="col-span-3 text-[13px] md:col-span-1">
        <div>Deadline {t.deadline}</div>
        <div className={due.tone === "muted" ? "text-ink-muted" : cn("font-semibold", toneText[due.tone])}>
          {due.text}
        </div>
      </div>
      <Dropdown
        aria-label={`Status of ${t.title}`}
        className="h-9 text-[13px]"
        options={statusOptions}
        value={t.column}
        onChange={(column) => onMove(column as BoardColumn)}
      />
      <button
        type="button"
        aria-label={`Edit ${t.title}`}
        onClick={onEdit}
        className={iconButtonClass(outlined)}
      >
        <EditIcon size={16} />
      </button>
      <ActionDialog
        trigger={
          <button
            type="button"
            aria-label={`Delete ${t.title}`}
            className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
          >
            <TrashIcon size={16} />
          </button>
        }
        title="Delete this task?"
        width={480}
        confirmLabel="Delete task"
        confirmVariant="danger"
        pendingLabel="Deleting…"
        action={() => deleteTask(t.id)}
      >
        <p className="m-0 text-sm leading-[1.55] text-ink-body">
          &quot;{t.title}&quot; and its comments will be removed from the board. This can&apos;t be
          undone.
        </p>
      </ActionDialog>
    </div>
  );
}

/** 6.2 The board's tasks, one card per staff member, with filters. */
export function AllotBoard() {
  return (
    <Suspense fallback={<p className="m-0 text-sm text-ink-muted">Loading work…</p>}>
      <WorkByStaff />
    </Suspense>
  );
}

function WorkByStaff() {
  const options = useBoardOptions();
  const staff = options.staff ?? [];
  const projects = options.projects ?? [];
  const { tasks, move, moveError, loadError } = useTasks();
  const [who, setWho] = useState(all);
  const [proj, setProj] = useState(all);
  const [status, setStatus] = useState(all);
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = tasks.filter(
    (t) =>
      (who === all || t.who?.id === who) &&
      (proj === all || t.project.id === proj) &&
      (status === all || t.column === status),
  );
  const people = [...new Map(shown.map((t) => [groupOf(t), t.who?.name ?? "Not allotted"]))].sort(
    ([, a], [, b]) => a.localeCompare(b),
  );
  const open = tasks.find((t) => t.id === openId);
  const notLoaded = [!options.staff && "staff", !options.projects && "projects"].filter(Boolean);
  const messages = [
    loadError,
    moveError,
    notLoaded.length > 0 &&
      `Could not load ${notLoaded.join(" and ")}. Refresh the page to try again.`,
  ];

  return (
    <>
      {messages.map(
        (message) =>
          message && (
            <p key={message} role="alert" className="m-0 text-sm font-medium text-danger">
              {message}
            </p>
          ),
      )}
      <div className="flex flex-wrap gap-3">
        <Dropdown
          aria-label="Staff"
          className="w-full sm:w-56"
          options={[
            { value: all, label: "All staff" },
            ...staff.map((s) => ({ value: s.id, label: s.name })),
          ]}
          value={who}
          onChange={setWho}
        />
        <Dropdown
          aria-label="Project"
          className="w-full sm:w-64"
          options={[
            { value: all, label: "All projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
          value={proj}
          onChange={setProj}
        />
        <Dropdown
          aria-label="Status"
          className="w-full sm:w-48"
          options={[{ value: all, label: "All statuses" }, ...statusOptions]}
          value={status}
          onChange={setStatus}
        />
      </div>

      {people.length === 0 && !loadError && (
        <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">
          {tasks.length === 0
            ? "No work allotted yet. Use Allot work to give someone a task."
            : "No work matches these filters."}
        </Card>
      )}

      {people.map(([id, name]) => {
        const theirs = tasks.filter((t) => groupOf(t) === id);
        const done = theirs.filter((t) => t.column === "Done").length;
        const designation = staff.find((s) => s.id === id)?.designation;
        const rows = shown.filter((t) => groupOf(t) === id);
        return (
          <Card key={id} className="p-4 sm:px-5 sm:py-4">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <Avatar initials={initials(name)} tone="info" size={36} />
              <div className="min-w-0 flex-1 break-words">
                <b>{name}</b>
                {designation && <span className="text-[13px] text-ink-muted"> · {designation}</span>}
              </div>
              <span className="text-[13px] text-ink-muted">
                {done} of {theirs.length} done
              </span>
              <div className="w-[140px]">
                <Bar value={(done / theirs.length) * 100} tone="info" label={`${name}: work done`} />
              </div>
            </div>
            {/* Earliest deadline first, finished work last. */}
            {[
              ...rows.filter((t) => t.column !== "Done"),
              ...rows.filter((t) => t.column === "Done"),
            ].map((t) => (
              <WorkRow
                key={t.id}
                task={t}
                onMove={(column) => move(t.id, column)}
                onEdit={() => setOpenId(t.id)}
              />
            ))}
          </Card>
        );
      })}

      {open && (
        <TaskDialog key={open.id} task={open} readOnly={false} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
