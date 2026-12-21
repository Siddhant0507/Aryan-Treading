import type { Metadata } from "next";
import Link from "next/link";

import { EmployeeHeader } from "@/components/employee/employee-header";
import { ReportBlockedSheet } from "@/components/employee/employee-sheets";
import { ComingSoon } from "@/components/shared/coming-soon";
import { ProgressBar } from "@/components/shared/progress-bar";
import { StatusPill } from "@/components/shared/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { employeeStats, employeeUser, myTasks, today } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My tasks" };

const labelClass = "text-[13px] font-semibold text-ink-body";
const fieldClass =
  "mt-1.5 h-11 rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm";

export default function EmployeeHomePage() {
  return (
    <>
      <EmployeeHeader>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-[13px] text-navy-muted">{today.short}</div>
            <h1 className="m-0 font-heading text-[28px] font-bold lg:text-[34px]">
              Hi {employeeUser.firstName}, {myTasks.length} tasks today
            </h1>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:w-[420px]">
            {employeeStats.map((s) => (
              <div key={s.label} className="rounded-lg bg-navy-raised p-2.5">
                <div className="text-xl font-bold">{s.value}</div>
                <div className="text-[11.5px] text-navy-sub">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </EmployeeHeader>

      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-6 lg:px-8 lg:py-8">
        {/* My tasks */}
        <section aria-labelledby="my-tasks" className="flex flex-col gap-4">
          <h2 id="my-tasks" className="m-0 font-heading text-xl font-bold">
            My tasks
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {myTasks.map((task) => (
              <Link
                key={task.id}
                href={`/app/tasks/${task.id}`}
                className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-4 text-ink no-underline transition-colors hover:border-line-strong hover:text-ink"
              >
                <div className="flex justify-between gap-2">
                  <StatusPill status={task.status} />
                  <span
                    className={cn(
                      "text-xs",
                      task.dueToday
                        ? "font-semibold text-danger"
                        : "text-ink-muted",
                    )}
                  >
                    {task.due}
                  </span>
                </div>
                <div className="text-base font-semibold">{task.title}</div>
                <div className="text-[13px] text-ink-muted">{task.project}</div>
                {task.progress !== undefined && (
                  <ProgressBar
                    value={task.progress}
                    label={`${task.title} progress`}
                    className="gap-2.5"
                  />
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* Log today's work */}
        <section
          aria-labelledby="log-work"
          className="flex flex-col gap-3.5 rounded-xl border-2 border-brand bg-white p-4 lg:sticky lg:top-6 lg:p-5"
        >
          <h2 id="log-work" className="m-0 font-heading text-xl font-bold">
            Log today&apos;s work
          </h2>

          <div>
            <Label htmlFor="task" className={labelClass}>
              Task
            </Label>
            <Select defaultValue={myTasks[0].id}>
              <SelectTrigger
                id="task"
                className="mt-1.5 w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink data-[size=default]:h-11"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {myTasks.map((task) => (
                  <SelectItem key={task.id} value={task.id}>
                    {task.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="hours" className={labelClass}>
                Hours
              </Label>
              <Input
                id="hours"
                inputMode="decimal"
                placeholder="8"
                className={fieldClass}
              />
            </div>
            <div>
              <Label htmlFor="progress" className={labelClass}>
                Progress now
              </Label>
              <Input
                id="progress"
                inputMode="numeric"
                placeholder="75%"
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="note" className={labelClass}>
              What did you do?
            </Label>
            <Textarea
              id="note"
              rows={3}
              placeholder="Welded rafters R7 to R10, fit-up checked for R11."
              className="mt-1.5 min-h-[86px] rounded-lg border-line-strong bg-white px-3 py-2.5 text-sm leading-normal text-ink md:text-sm"
            />
          </div>

          <div className="flex gap-2">
            <ComingSoon feature="Photo upload">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-lg border-line-strong bg-white text-[13px] font-semibold text-ink hover:bg-page"
              >
                Add photo
              </Button>
            </ComingSoon>
            <ReportBlockedSheet
              taskKey={myTasks[0].id}
              taskTitle={myTasks[0].title}
            >
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-lg border-brand-border bg-brand-soft text-[13px] font-semibold text-brand-deep hover:bg-peach hover:text-brand-deep"
              >
                Report blocked
              </Button>
            </ReportBlockedSheet>
          </div>

          <ComingSoon feature="Saving work logs">
            <Button
              type="button"
              className="h-12 rounded-lg bg-brand text-[15px] font-semibold text-white hover:bg-brand-hover"
            >
              Save work log
            </Button>
          </ComingSoon>
        </section>
      </main>
    </>
  );
}
