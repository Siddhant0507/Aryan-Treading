import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectTag } from "@/components/admin/ui";
import { EmployeeBar } from "@/components/employee/employee-header";
import { ReportBlockedSheet } from "@/components/employee/employee-sheets";
import { TaskControls } from "@/components/employee/task-controls";
import { FileIcon } from "@/components/icons";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Tone } from "@/lib/admin-data";
import { getMyTask, myBoardTasks, myTaskDetails } from "@/lib/employee-data";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return myBoardTasks.map((t) => ({ key: t.key }));
}

export async function generateMetadata(
  props: PageProps<"/app/tasks/[key]">,
): Promise<Metadata> {
  const { key } = await props.params;
  const task = getMyTask(key);
  return { title: task ? `${task.key} ${task.title}` : "Task" };
}

const card = "rounded-xl border border-line bg-white p-4";
const priorityClass = {
  High: "text-danger",
  Medium: "text-ink",
  Low: "text-ink",
} as const;
const projectTone: Record<string, Tone> = {
  "Metro canopy": "info",
  "PEB warehouse": "purple",
  "Metro depot": "warn",
};

export default async function EmployeeTaskPage(
  props: PageProps<"/app/tasks/[key]">,
) {
  const { key } = await props.params;
  const task = getMyTask(key);
  if (!task) notFound();
  const detail = myTaskDetails[key];
  const checklist = detail?.checklist ?? [];
  const doneCount = checklist.filter((c) => c.done).length;
  const tone = projectTone[task.project] ?? "info";

  return (
    <>
      <EmployeeBar title={task.key} backHref="/app/board" />
      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-3.5 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:py-8">
        <div className="flex flex-col gap-3.5">
          <section className={cn(card, "flex flex-col gap-3")}>
            <ProjectTag label={task.project} tone={tone} />
            <h2 className="m-0 font-heading text-2xl leading-[1.15] font-bold">
              {task.title}
            </h2>
            <div className="flex flex-wrap gap-4 text-[13px] text-ink-muted">
              <span>
                Due{" "}
                <b className={task.dueToday ? "text-danger" : "text-ink"}>
                  {task.dueToday ? "Today" : task.due}
                </b>
              </span>
              <span>
                Priority{" "}
                <b className={priorityClass[task.priority]}>{task.priority}</b>
              </span>
              <span>{detail?.hoursLogged ?? "No hours logged yet"}</span>
            </div>
            <TaskControls status={task.status} progress={task.progress ?? 0} />
          </section>

          <section className={card}>
            <h3 className="mt-0 mb-2 text-lg font-bold">Description</h3>
            <p className="m-0 text-sm leading-[1.55] text-ink-body">
              {detail?.description ?? (
                <span className="text-ink-muted">No description yet.</span>
              )}
            </p>
            {(detail?.files ?? []).map((file) => (
              <ComingSoon key={file} feature="File downloads">
                <a
                  href="#"
                  className="mt-3 flex min-h-11 items-center gap-2.5 rounded-lg border border-line px-3 text-sm text-ink no-underline hover:border-line-strong hover:text-ink"
                >
                  <FileIcon className="text-danger" />
                  {file}
                </a>
              </ComingSoon>
            ))}
          </section>
        </div>

        <div className="flex flex-col gap-3.5">
          <section className={card}>
            <h3 className="mt-0 mb-1 text-lg font-bold">
              Checklist{" "}
              {checklist.length > 0 && (
                <span className="font-sans text-[13px] font-medium text-ink-muted">
                  {doneCount} of {checklist.length}
                </span>
              )}
            </h3>
            {checklist.length === 0 ? (
              <p className="m-0 pt-1 text-sm text-ink-muted">
                No checklist items yet.
              </p>
            ) : (
              checklist.map((item) => (
                <label
                  key={item.label}
                  className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line-soft text-sm has-checked:text-ink-muted has-checked:line-through"
                >
                  <input
                    type="checkbox"
                    defaultChecked={item.done}
                    className="size-5 flex-none accent-success-strong"
                  />
                  {item.label}
                </label>
              ))
            )}
          </section>

          <section className={cn(card, "flex flex-col gap-3")}>
            <h3 className="m-0 text-lg font-bold">Comments</h3>
            {(detail?.comments ?? []).length === 0 && (
              <p className="m-0 text-sm text-ink-muted">No comments yet.</p>
            )}
            {(detail?.comments ?? []).map((c) => (
              <div key={c.text} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 flex-none items-center justify-center rounded-full bg-success-soft text-[11.5px] font-semibold text-success"
                >
                  {c.who}
                </span>
                <div className="text-sm leading-normal">
                  <b>{c.name}</b>{" "}
                  <span className="text-xs text-ink-muted">{c.when}</span>
                  <br />
                  {c.text}
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <label htmlFor="comment" className="sr-only">
                Write a comment
              </label>
              <Input
                id="comment"
                placeholder="Write a comment"
                className="h-11 min-w-0 flex-1 rounded-lg border-line-strong bg-white px-3 text-sm md:text-sm"
              />
              <ComingSoon feature="Comments">
                <Button
                  variant="outline"
                  className="h-11 rounded-lg border-line-strong bg-white px-3.5 text-sm font-semibold text-ink hover:bg-page hover:text-ink"
                >
                  Send
                </Button>
              </ComingSoon>
            </div>
          </section>

          <div className="flex gap-2">
            <ReportBlockedSheet taskKey={task.key} taskTitle={task.title}>
              <Button
                variant="outline"
                className="h-11 flex-1 rounded-lg border-brand-border bg-brand-soft text-sm font-semibold text-brand-deep hover:bg-peach hover:text-brand-deep"
              >
                Report blocked
              </Button>
            </ReportBlockedSheet>
            <Button
              asChild
              className="h-11 flex-1 rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover hover:text-white"
            >
              <Link href="/app#log-work">Log work</Link>
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
