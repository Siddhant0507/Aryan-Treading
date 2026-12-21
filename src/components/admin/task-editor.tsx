import Link from "next/link";

import { BoardScreen } from "@/components/admin/board-screen";
import { DeleteTaskDialog } from "@/components/admin/dialogs";
import { FormSelect } from "@/components/admin/form-select";
import { RoutePopup } from "@/components/admin/route-popup";
import { TaskActivity } from "@/components/admin/task-activity";
import {
  Avatar,
  ProjectTag,
  inputClass,
  labelClass,
  outlineButton,
  primaryButton,
} from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  getProject,
  people,
  taskDetails,
  workLogs,
  type BoardTask,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const statusLabel = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
} as const;
const priorityLabel = { high: "High", medium: "Medium", low: "Low" } as const;

function FileIcon({ kind }: { kind: "pdf" | "sheet" }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2}
      className={kind === "pdf" ? "stroke-danger" : "stroke-info"}
    >
      <path d="M6 2h9l5 5v15H6z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-5 mb-2 text-lg font-bold first:mt-0">{children}</h2>;
}

/** 5.3 Task detail: a popup over the board, content on the left and fields on the right. */
export function TaskEditor({ task }: { task: BoardTask }) {
  const project = getProject(task.projectId);
  const detail = taskDetails[task.key];
  const logs = workLogs
    .filter((l) => l.taskKey === task.key)
    .map((l) => ({
      who: l.who,
      date: l.date,
      note: l.note,
      hours: l.hours,
      photos: l.photos,
    }));
  const checklist = detail?.checklist ?? [];
  const doneCount = checklist.filter((c) => c.done).length;
  const { status, progress } = task;

  return (
    <RoutePopup
      label={`Task ${task.key}`}
      closeHref="/admin/board"
      behind={<BoardScreen />}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-7">
        <div className="w-full min-w-0 sm:w-auto sm:flex-1">
          <div className="flex items-center gap-2">
            {project && <ProjectTag label={project.short} tone={project.tag} />}
            <span className="text-[13px] font-semibold text-ink-muted">
              {task.key}
            </span>
          </div>
          <h1 className="mt-2 mb-0 text-2xl leading-tight font-bold sm:text-[28px]">
            {task.title}
          </h1>
        </div>
        <div className="order-first ml-auto flex items-center gap-2 sm:order-none">
          <DeleteTaskDialog task={task} logCount={logs.length}>
            <Button
              variant="outline"
              className={cn(outlineButton, "text-danger hover:text-danger")}
            >
              Delete
            </Button>
          </DeleteTaskDialog>
          <ComingSoon feature="Saving tasks">
            <Button className={primaryButton}>Save</Button>
          </ComingSoon>
          <Link
            href="/admin/board"
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-lg text-ink-body hover:bg-page hover:text-ink"
          >
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap">
        <div className="order-2 flex min-w-0 flex-[999_1_520px] flex-col gap-5 px-5 py-6 sm:px-7 md:order-1">
          <section>
            <>
              <SectionTitle>Description</SectionTitle>
              <p className="m-0 text-[15px] leading-relaxed text-ink-body">
                {detail?.description ?? (
                  <span className="text-ink-muted">No description yet.</span>
                )}
              </p>
            </>

            <SectionTitle>
              Checklist{" "}
              {checklist.length > 0 && (
                <span className="font-sans text-sm font-medium text-ink-muted">
                  {doneCount} of {checklist.length}
                </span>
              )}
            </SectionTitle>
            {checklist.length === 0 ? (
              <p className="m-0 text-sm text-ink-muted">
                No checklist items yet.
              </p>
            ) : (
              <ul className="m-0 list-none p-0">
                {checklist.map((item) => (
                  <li key={item.label} className="border-b border-line-soft">
                    <label
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-3 text-sm",
                        item.done && "text-ink-muted line-through",
                      )}
                    >
                      <Checkbox
                        defaultChecked={item.done}
                        className="size-5 rounded border-2 border-line-dashed data-checked:border-success-strong data-checked:bg-success-strong"
                      />
                      {item.label}
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <ComingSoon feature="Checklist editing">
              <button
                type="button"
                className="mt-2 text-[13px] font-semibold text-brand-hover hover:text-brand-deep"
              >
                + Add item
              </button>
            </ComingSoon>

            <SectionTitle>Drawings and files</SectionTitle>
            <div className="flex flex-wrap gap-3">
              {(detail?.files ?? []).map((f) => (
                <ComingSoon key={f.name} feature="File downloads">
                  <a
                    href="#"
                    className="flex items-center gap-2.5 rounded-lg border border-line px-3.5 py-2.5 text-sm text-ink no-underline hover:border-line-strong hover:text-ink"
                  >
                    <FileIcon kind={f.kind} />
                    {f.name}
                  </a>
                </ComingSoon>
              ))}
              <ComingSoon feature="Attachments">
                <Button
                  variant="outline"
                  className={cn(outlineButton, "border-dashed")}
                >
                  + Attach
                </Button>
              </ComingSoon>
            </div>
          </section>

          <TaskActivity bare activity={detail?.activity ?? []} logs={logs} />
        </div>

        {/* Side panel: above the content on phones, beside it on desktop */}
        <aside className="order-1 flex min-w-0 flex-[1_1_300px] flex-col gap-4 border-b border-line bg-panel p-5 sm:p-6 md:order-2 md:border-b-0 md:border-l">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="status" className={labelClass}>
              Status
            </label>
            <FormSelect
              id="status"
              options={["To do", "In progress", "Done"]}
              defaultValue={statusLabel[status]}
              triggerClassName={
                status === "in_progress"
                  ? "border-info-border bg-info-soft font-semibold text-info"
                  : undefined
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={labelClass}>Progress</span>
            <div className="flex items-center gap-3">
              <div
                role="progressbar"
                aria-label="Task progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2.5 w-full rounded-[5px] bg-track"
              >
                <div
                  className="h-2.5 rounded-[5px] bg-brand"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-bold">{progress}%</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={labelClass}>Assignee</span>
            <div className="flex h-11 items-center gap-2.5 rounded-lg border border-line-strong px-3">
              <Avatar person={task.assignee} />
              <span className="text-sm">{people[task.assignee].name}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="priority" className={labelClass}>
              Priority
            </label>
            <FormSelect
              id="priority"
              options={["High", "Medium", "Low"]}
              defaultValue={priorityLabel[task.priority]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="start" className={labelClass}>
                Start
              </label>
              <Input
                id="start"
                defaultValue={detail?.start}
                placeholder="DD Mon YYYY"
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="due" className={labelClass}>
                Due
              </label>
              <Input
                id="due"
                defaultValue={detail?.dueFull ?? task.due}
                placeholder="DD Mon YYYY"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={labelClass}>Hours logged</span>
            <span className="text-sm">
              {detail?.hours ?? "No hours logged yet"}
            </span>
          </div>

          <div className="text-xs text-ink-muted">
            {detail?.created ?? "Created by Naru"}
          </div>
        </aside>
      </div>
    </RoutePopup>
  );
}
