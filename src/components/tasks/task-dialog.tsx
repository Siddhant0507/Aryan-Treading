"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import { TrashIcon, WhatsAppIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, linkClass } from "@/components/kit/buttons";
import { DatePicker } from "@/components/kit/date-picker";
import { Field, Input, Select } from "@/components/kit/form";
import { Bar } from "@/components/kit/progress";
import { ComingSoon, useComingSoon } from "@/components/shared/coming-soon";
import { DialogClose, DialogComingSoonButton, FormDialog } from "@/components/shared/form-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import { StaffReminderDialog } from "@/components/staff/staff-dialogs";
import { projectById } from "@/lib/data/projects";
import { admin as adminUser, staff, staffById } from "@/lib/data/staff";
import { boardColumns, taskDue, type BoardColumn, type BoardTask } from "@/lib/data/tasks";
import { priorityTone } from "@/lib/data/work";
import { cn } from "@/lib/utils";

const labelClass = "mb-1.5 text-[13px] font-semibold text-ink-body";
const priorities = ["High", "Medium", "Low"] as const;

const columnText: Record<BoardColumn, string> = {
  "To do": "text-ink",
  "In progress": "text-info",
  Done: "text-success",
};

/**
 * 6.6 / 9.4 One task: status, checklist, notes, comments and its details.
 * Save moves the card on the board; other changes can't be stored yet, so Save
 * says so. `readOnly` is for staff looking at someone else's card.
 */
export function TaskDialog({
  task: t,
  readOnly,
  onClose,
  onMove,
}: {
  task: BoardTask;
  readOnly: boolean;
  onClose: () => void;
  onMove: (column: BoardColumn) => void;
}) {
  const { admin, paths } = useWorkspace();
  const showComingSoon = useComingSoon();
  const [column, setColumn] = useState(t.column);
  const [checks, setChecks] = useState(() => t.checklist.map((c) => c.done));
  const [who, setWho] = useState(staffById(t.who).name);
  const [deadline, setDeadline] = useState(t.deadline);
  const [priority, setPriority] = useState<string>(t.priority);

  const project = projectById(t.projectId)!;
  const member = staffById(t.who);
  const due = taskDue(t);
  const done = checks.filter(Boolean).length;
  const edited =
    who !== member.name ||
    deadline !== t.deadline ||
    priority !== t.priority ||
    checks.some((c, i) => c !== t.checklist[i].done);

  const save = () => {
    onMove(column);
    onClose();
    if (edited) showComingSoon("Saving task details");
  };

  return (
    <FormDialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={t.title}
      width={860}
      focusFirstField={false}
      description={
        <span className="flex flex-wrap gap-1.5">
          <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
          <Pill tone={due.tone === "muted" ? "locked" : due.tone}>
            {t.column === "Done" || due.text.startsWith("Deadline")
              ? due.text
              : `${due.text} · ${t.deadline.slice(0, 6)}`}
          </Pill>
        </span>
      }
      footer={
        readOnly ? (
          <DialogClose className={buttonClass("outline")}>Close</DialogClose>
        ) : (
          <>
            {admin && (
              <>
                <span className="mr-auto">
                  <DialogComingSoonButton feature="Deleting tasks" variant="dangerOutline">
                    <TrashIcon size={16} />
                    Delete task
                  </DialogComingSoonButton>
                </span>
                <StaffReminderDialog
                  member={member}
                  trigger={
                    <button type="button" className={buttonClass("whatsapp")}>
                      <WhatsAppIcon size={16} />
                      WhatsApp reminder
                    </button>
                  }
                />
              </>
            )}
            <DialogClose className={buttonClass("outline")}>Cancel</DialogClose>
            <button type="button" className={buttonClass("primary")} onClick={save}>
              Save
            </button>
          </>
        )
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <div className={labelClass}>Status</div>
            <div role="group" aria-label="Status" className="flex gap-1 rounded-[10px] bg-segment p-1">
              {boardColumns.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={column === c}
                  disabled={readOnly}
                  onClick={() => setColumn(c)}
                  className={cn(
                    "h-[38px] flex-1 rounded-[7px] text-[13.5px] font-semibold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                    column === c
                      ? cn("bg-white shadow-[0_1px_3px_rgba(20,26,34,0.15)]", columnText[c])
                      : "text-ink-muted enabled:hover:text-ink",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={labelClass}>
              Checklist · {done} of {checks.length}
            </div>
            <Bar value={(done / checks.length) * 100} tone="info" label="Checklist done" />
            <div className="mt-2">
              {t.checklist.map((c, i) => (
                <label key={c.name} className="flex items-center gap-2.5 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={checks[i]}
                    disabled={readOnly}
                    onChange={() => setChecks((cs) => cs.map((v, j) => (j === i ? !v : v)))}
                    className="size-[18px] flex-none accent-navy"
                  />
                  <span className={cn(checks[i] && "text-ink-muted line-through")}>{c.name}</span>
                </label>
              ))}
            </div>
            <Link href={paths.checklist(t.projectId)} className={cn(linkClass, "text-[13px]")}>
              Open project document checklist
            </Link>
          </div>

          {t.notes && (
            <div>
              <div className={labelClass}>Notes</div>
              <div className="rounded-lg border border-line-soft bg-panel px-3 py-2.5 text-sm leading-normal text-ink-body">
                {t.notes}
              </div>
            </div>
          )}

          <div>
            <div className={labelClass}>Comments and activity</div>
            {t.comments.length === 0 && (
              <p className="m-0 text-[13.5px] text-ink-muted">No comments yet.</p>
            )}
            <div className="flex flex-col gap-3">
              {t.comments.map((c) => {
                const p =
                  c.who === "admin" ? { ...adminUser, tone: "navy" as const } : staffById(c.who);
                return (
                  <div key={c.when + c.text} className="flex gap-2.5">
                    <Avatar initials={p.initials} tone={p.tone} size={28} />
                    <div className="min-w-0 text-[13.5px] leading-[1.45]">
                      <b>{p.name}</b> <span className="text-ink-muted">· {c.when}</span>
                      <div>{c.text}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            {!readOnly && (
              <div className="mt-3 flex gap-2">
                <Input aria-label="Add a comment" placeholder="Add a comment" />
                <ComingSoon feature="Posting comments">
                  <button type="button" className={buttonClass("outline")}>
                    Post
                  </button>
                </ComingSoon>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3.5 self-start rounded-[10px] border border-line-soft bg-panel p-4">
          {admin ? (
            <Field id="task_who" label="Allotted to">
              <Select
                id="task_who"
                options={staff.map((s) => s.name)}
                value={who}
                onChange={(e) => setWho(e.target.value)}
              />
            </Field>
          ) : (
            <div>
              <div className={labelClass}>Allotted to</div>
              <div className="flex min-h-11 flex-wrap items-center gap-2 text-sm">
                <Avatar initials={member.initials} tone={member.tone} size={28} />
                {member.name}
                <span className="text-xs text-ink-muted">· set by admin</span>
              </div>
            </div>
          )}
          <div>
            <div className={labelClass}>Project</div>
            <Link href={paths.project(t.projectId)} className={linkClass}>
              {project.name}
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <AuthorityTag id={project.authority} />
              <span className="text-[12.5px] text-ink-muted">{t.topic}</span>
            </div>
          </div>
          <Field id="task_deadline" label="Deadline">
            <DatePicker
              id="task_deadline"
              value={deadline}
              disabled={readOnly}
              onChange={setDeadline}
            />
          </Field>
          <Field id="task_priority" label="Priority">
            <Select
              id="task_priority"
              options={priorities}
              value={priority}
              disabled={readOnly}
              onChange={(e) => setPriority(e.target.value)}
            />
          </Field>
          <div className="text-[12.5px] leading-normal text-ink-muted">
            Allotted by {adminUser.name} on {t.allotted}
            <br />
            Updated {t.updated}
          </div>
        </div>
      </div>
    </FormDialog>
  );
}
