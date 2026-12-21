import type { Metadata } from "next";
import Link from "next/link";

import { chipClass } from "@/components/admin/ui";
import { EmployeeBar } from "@/components/employee/employee-header";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { historyDays, weekHours } from "@/lib/employee-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Work history" };

const card = "rounded-xl border border-line bg-white";
/** Bar height in px per logged hour (the design's scale: 8 h → 88 px). */
const pxPerHour = 11;

export default function WorkHistoryPage() {
  return (
    <>
      <EmployeeBar title="Work history" />
      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-3.5 p-4 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:py-8">
        <div className="flex flex-col gap-3.5 lg:sticky lg:top-6">
          <section className={cn(card, "p-4")}>
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 font-heading text-xl font-bold">This week</h2>
              <span className="text-[13px] text-ink-muted">
                {weekHours.label}
              </span>
            </div>
            <div className="mt-1 font-heading text-4xl font-bold">
              {weekHours.total}
            </div>
            <figure
              className="m-0 mt-2"
              aria-label={`Hours per day: ${weekHours.days
                .map((d) => `${d.day} ${d.hours || "none"}`)
                .join(", ")}`}
            >
              <div
                aria-hidden="true"
                className="flex h-[140px] items-end gap-2"
              >
                {weekHours.days.map((d) => (
                  <div
                    key={d.day}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-[11.5px] font-semibold text-ink-body">
                      {d.hours || "–"}
                    </span>
                    <div
                      className={cn(
                        "min-h-1 w-full max-w-7 rounded-t",
                        d.hours ? "bg-brand" : "bg-track",
                      )}
                      style={{ height: d.hours * pxPerHour }}
                    />
                    <span className="text-xs text-ink-muted">{d.day}</span>
                  </div>
                ))}
              </div>
            </figure>
          </section>

          <div
            role="group"
            aria-label="Period"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed="true"
              className={cn(chipClass(true), "h-10")}
            >
              This week
            </button>
            {["Last week", "This month"].map((p) => (
              <ComingSoon key={p} feature="Other periods">
                <button
                  type="button"
                  aria-pressed="false"
                  className={cn(chipClass(false), "h-10")}
                >
                  {p}
                </button>
              </ComingSoon>
            ))}
          </div>

          <Button
            asChild
            className="hidden h-12 rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover hover:text-white lg:flex"
          >
            <Link href="/app#log-work">+ Log today&apos;s work</Link>
          </Button>
        </div>

        <div className="flex flex-col gap-3.5">
          {historyDays.map((day) => (
            <section key={day.date} className={cn(card, "px-4 py-3.5")}>
              <div className="flex items-center justify-between pb-1">
                <h3 className="m-0 text-[17px] font-bold">{day.date}</h3>
                <span className="text-[13px] font-semibold text-ink-body">
                  {day.total}
                </span>
              </div>
              {day.entries.map((e) => (
                <div
                  key={e.task + e.note}
                  className="border-t border-line-soft py-3"
                >
                  <div className="flex justify-between gap-2">
                    <span className="text-sm font-semibold">{e.task}</span>
                    <b className="text-sm whitespace-nowrap">{e.hours}</b>
                  </div>
                  <div className="text-xs text-ink-muted">{e.project}</div>
                  <div className="mt-1 text-sm leading-normal text-ink-body">
                    {e.note}
                  </div>
                  {e.photos && (
                    <div className="mt-1 text-xs text-ink-muted">
                      {e.photos} photos attached
                    </div>
                  )}
                </div>
              ))}
            </section>
          ))}

          <Button
            asChild
            className="h-12 rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover hover:text-white lg:hidden"
          >
            <Link href="/app#log-work">+ Log today&apos;s work</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
