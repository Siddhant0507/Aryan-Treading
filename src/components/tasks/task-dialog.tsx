"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { addTaskComment, deleteTask, updateTask } from "@/app/task-actions";
import { AuthorityTag } from "@/components/approvals/stage-pills";
import { TrashIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, linkClass } from "@/components/kit/buttons";
import { DatePicker, toIsoDay } from "@/components/kit/date-picker";
import { Dropdown } from "@/components/kit/dropdown";
import { Field, Input, Textarea } from "@/components/kit/form";
import { Bar } from "@/components/kit/progress";
import { DialogClose, FormDialog } from "@/components/shared/form-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import { useBoardOptions } from "@/components/tasks/board-options";
import { ChecklistEditor } from "@/components/tasks/checklist-editor";
import type { ActionResult } from "@/lib/auth-rules";
import {
  boardColumns,
  noTopic,
  priorities,
  taskDue,
  type BoardColumn,
  type BoardTask,
} from "@/lib/data/tasks";
import { priorityTone } from "@/lib/data/work";
import { initials } from "@/lib/initials";
import { cn } from "@/lib/utils";

const labelClass = "mb-1.5 text-[13px] font-semibold text-ink-body";

const columnText: Record<BoardColumn, string> = {
  "To do": "text-ink",
  "In progress": "text-info",
  Done: "text-success",
};

/**
 * 6.6 / 9.4 One task. The admin can change everything and delete it; staff can
 * change their own, except its project and person. `readOnly` is for staff
 * looking at someone else's card.
 */
export function TaskDialog({
  task: t,
  readOnly,
  onClose,
}: {
  task: BoardTask;
  readOnly: boolean;
  onClose: () => void;
}) {
  const { admin, paths } = useWorkspace();
  const options = useBoardOptions();
  const [title, setTitle] = useState(t.title);
  const [column, setColumn] = useState<BoardColumn>(t.column);
  const [checklist, setChecklist] = useState(t.checklist);
  const [notes, setNotes] = useState(t.notes);
  const [who, setWho] = useState(t.who?.id);
  const [projectId, setProjectId] = useState(t.project.id);
  const [topic, setTopic] = useState(t.topic ?? noTopic);
  const [deadline, setDeadline] = useState(t.deadline);
  const [priority, setPriority] = useState<string>(t.priority);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [posting, startPosting] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Keep the saved choices in the lists even when they are no longer offered.
  const staff = options.staff ?? [];
  const people = t.who && !staff.some((s) => s.id === t.who!.id) ? [...staff, t.who] : staff;
  const listed = options.projects ?? [];
  const projects = listed.some((p) => p.id === t.project.id)
    ? listed
    : [...listed, { ...t.project, topics: [] }];
  const project = projects.find((p) => p.id === projectId)!;
  const topics =
    projectId === t.project.id && t.topic && !project.topics.includes(t.topic)
      ? [...project.topics, t.topic]
      : project.topics;

  const due = taskDue(t);
  const done = checklist.filter((c) => c.done).length;

  const run = (action: () => Promise<ActionResult>) => {
    setError(null);
    startTransition(async () => {
      let result: ActionResult;
      try {
        result = await action();
      } catch {
        result = { error: "Something went wrong. Please try again." };
      }
      startTransition(() => {
        if ("error" in result) setError(result.error);
        else onClose();
      });
    });
  };

  /** Posts straight away and keeps the popup open, with any unsaved changes. */
  const post = () => {
    if (posting || pending || !comment.trim()) return;
    setCommentError(null);
    startPosting(async () => {
      const result = await addTaskComment(t.id, comment).catch(() => ({
        error: "Could not post the comment. Please try again.",
      }));
      startPosting(() => {
        if ("error" in result) setCommentError(result.error);
        else setComment("");
      });
    });
  };

  const save = () => {
    const form = new FormData();
    form.set("task_id", t.id);
    form.set("title", title);
    form.set("column", column);
    form.set("checklist", JSON.stringify(checklist));
    form.set("notes", notes);
    form.set("assigned_to", who ?? "");
    form.set("project_id", projectId);
    form.set("topic", topic);
    form.set("deadline", toIsoDay(deadline));
    form.set("priority", priority);
    run(async () => {
      // A comment typed but not posted yet goes with the save.
      if (comment.trim()) {
        const posted = await addTaskComment(t.id, comment);
        if ("error" in posted) return posted;
        setComment("");
      }
      return updateTask(form);
    });
  };

  const footer = readOnly ? (
    <DialogClose className={buttonClass("outline")}>Close</DialogClose>
  ) : confirming ? (
    <>
      <span className="mr-auto self-center text-sm text-ink-body">
        Delete this task? This can&apos;t be undone.
      </span>
      <button
        type="button"
        disabled={pending}
        className={buttonClass("outline")}
        onClick={() => setConfirming(false)}
      >
        Keep it
      </button>
      <button
        type="button"
        disabled={pending}
        className={buttonClass("danger")}
        onClick={() => run(() => deleteTask(t.id))}
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
    </>
  ) : (
    <>
      {admin && (
        <button
          type="button"
          disabled={pending}
          className={buttonClass("dangerOutline", "md", "mr-auto")}
          onClick={() => setConfirming(true)}
        >
          <TrashIcon size={16} />
          Delete task
        </button>
      )}
      <DialogClose className={buttonClass("outline")} disabled={pending}>
        Cancel
      </DialogClose>
      <button type="button" disabled={pending || posting} className={buttonClass("primary")} onClick={save}>
        {pending ? "Saving…" : "Save"}
      </button>
    </>
  );

  return (
    <FormDialog
      open
      onOpenChange={(next) => !next && !pending && onClose()}
      title={t.title}
      width={860}
      focusFirstField={false}
      description={
        <span className="flex flex-wrap gap-1.5">
          <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
          <Pill tone={due.tone === "muted" ? "locked" : due.tone}>
            {t.column === "Done" ? due.text : `${due.text} · ${t.deadline.slice(0, 6)}`}
          </Pill>
        </span>
      }
      footer={footer}
    >
      {error && (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-w-0 flex-col gap-4">
          {!readOnly && (
            <Field id="task_title" label="Task">
              <Input
                id="task_title"
                maxLength={200}
                autoComplete="off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
          )}
          {readOnly ? (
            t.notes && (
              <div>
                <div className={labelClass}>Task description</div>
                <div className="rounded-lg border border-line-soft bg-panel px-3 py-2.5 text-sm leading-normal whitespace-pre-line text-ink-body">
                  {t.notes}
                </div>
              </div>
            )
          ) : (
            <Field id="task_notes" label="Task description">
              <Textarea
                id="task_notes"
                rows={3}
                maxLength={2000}
                placeholder="What to carry, whom to meet"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Field>
          )}

          <div>
            <div className={labelClass}>
              Checklist · {done} of {checklist.length}
            </div>
            {checklist.length > 0 && (
              <Bar value={(done / checklist.length) * 100} tone="info" label="Checklist done" />
            )}
            <div className="my-2">
              {readOnly ? (
                t.checklist.map((c, i) => (
                  <label key={i} className="flex items-center gap-2.5 py-1 text-sm">
                    <input
                      type="checkbox"
                      checked={c.done}
                      disabled
                      className="size-[18px] flex-none accent-navy"
                    />
                    <span className={cn(c.done && "text-ink-muted line-through")}>{c.name}</span>
                  </label>
                ))
              ) : (
                <ChecklistEditor items={checklist} onChange={setChecklist} />
              )}
            </div>
          </div>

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
              Comments{t.comments && t.comments.length > 0 && ` · ${t.comments.length}`}
            </div>
            {!t.comments ? (
              <p className="m-0 text-[13.5px] text-ink-muted">
                Comments can&apos;t be saved yet: run supabase/task-comments.sql in Supabase, then
                refresh.
              </p>
            ) : (
              <>
                {!readOnly && (
                  <div className="mb-3 flex gap-2">
                    <Input
                      aria-label="Add a comment"
                      placeholder="Add a comment"
                      maxLength={2000}
                      autoComplete="off"
                      value={comment}
                      readOnly={posting || pending}
                      onChange={(e) => setComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.nativeEvent.isComposing) post();
                      }}
                    />
                    <button
                      type="button"
                      disabled={posting || pending || !comment.trim()}
                      className={buttonClass("outline", "md", "disabled:opacity-50")}
                      onClick={post}
                    >
                      {posting ? "Posting…" : "Post"}
                    </button>
                  </div>
                )}
                {commentError && (
                  <p role="alert" className="mt-0 mb-3 text-sm font-medium text-danger">
                    {commentError}
                  </p>
                )}
                {t.comments.length === 0 && (
                  <p className="m-0 text-[13.5px] text-ink-muted">No comments yet.</p>
                )}
                <div className="flex flex-col gap-3">
                  {t.comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar initials={initials(c.by)} tone="info" size={28} />
                      <div className="min-w-0 flex-1 text-[13.5px] leading-[1.45]">
                        <b>{c.by}</b> <span className="text-ink-muted">· {c.when}</span>
                        <div className="break-words">{c.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3.5 self-start rounded-[10px] border border-line-soft bg-panel p-4">
          {admin ? (
            <>
              <Field id="task_who" label="Allotted to">
                <Dropdown
                  id="task_who"
                  placeholder="Choose a staff member"
                  options={people.map((s) => ({ value: s.id, label: s.name }))}
                  value={who}
                  onChange={setWho}
                />
              </Field>
              <Field id="task_project" label="Project">
                <Dropdown
                  id="task_project"
                  options={projects.map((p) => ({ value: p.id, label: p.name }))}
                  value={projectId}
                  onChange={(id) => {
                    setProjectId(id);
                    setTopic(id === t.project.id ? (t.topic ?? noTopic) : noTopic);
                  }}
                />
              </Field>
              <Field id="task_topic" label="Stage or NOC">
                <Dropdown
                  id="task_topic"
                  options={[
                    { value: noTopic, label: "No stage or NOC" },
                    ...topics.map((name) => ({ value: name, label: name })),
                  ]}
                  value={topic}
                  onChange={setTopic}
                />
              </Field>
            </>
          ) : (
            <>
              <div>
                <div className={labelClass}>Allotted to</div>
                <div className="flex min-h-11 flex-wrap items-center gap-2 text-sm">
                  {t.who && <Avatar initials={initials(t.who.name)} tone="info" size={28} />}
                  {t.who?.name ?? "Nobody"}
                </div>
              </div>
              <div>
                <div className={labelClass}>Project</div>
                <div className="text-sm">{project.name}</div>
                {t.topic && <div className="text-[12.5px] text-ink-muted">{t.topic}</div>}
              </div>
            </>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <AuthorityTag id={project.authority} />
            <Link href={paths.project(projectId)} className={cn(linkClass, "text-[13px]")}>
              Open project
            </Link>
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
            <Dropdown
              id="task_priority"
              options={priorities.map((p) => ({ value: p, label: p }))}
              value={priority}
              disabled={readOnly}
              onChange={setPriority}
            />
          </Field>
          <div className="text-[12.5px] leading-normal text-ink-muted">
            Added by {t.allottedBy} on {t.allotted}
            <br />
            Updated {t.updated}
          </div>
        </div>
      </div>
    </FormDialog>
  );
}
