"use client";

import { useState } from "react";

import { WhatsAppIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, chipClass } from "@/components/kit/buttons";
import { StatCard } from "@/components/kit/card";
import { toneFill, toneText } from "@/components/kit/tone";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { StaffReminderDialog } from "@/components/staff/staff-dialogs";
import { staffById } from "@/lib/data/staff";
import { warningLevels, warnings, type WarningLevel } from "@/lib/data/warnings";
import { useWorkspace } from "@/components/shared/workspace";
import { cn } from "@/lib/utils";

type Filter = "all" | WarningLevel;

const statLabels: Record<WarningLevel, string> = {
  critical: "Critical · overdue",
  urgent: "Urgent · within 3 days",
  upcoming: "Upcoming · this week",
};

/** 7.1 Alert banner, level counts, filters and the deadline rows. */
export function WarningsList() {
  const [filter, setFilter] = useState<Filter>("all");
  const [done, setDone] = useState<string[]>([]);
  const open = warnings.filter((w) => !done.includes(w.id));
  const count = (l: WarningLevel) => open.filter((w) => w.level === l).length;
  const shown = open.filter((w) => filter === "all" || w.level === filter);
  const amit = staffById("ap");
  const { admin } = useWorkspace();
  const levels = Object.keys(warningLevels) as WarningLevel[];

  return (
    <>
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3.5 rounded-[10px] border border-[#F5C2BD] bg-danger-soft px-4 py-3.5 text-[#7A1A12]"
      >
        <span aria-hidden="true" className="text-xl">
          🚨
        </span>
        <span className="min-w-[220px] flex-1 text-sm">
          <b>
            {count("critical")} overdue and {count("urgent")} due in the next 2 days.
          </b>{" "}
          {amit.name} has {open.filter((w) => w.who === "ap" && w.level !== "upcoming").length} of
          them.
        </span>
        {admin && (
        <StaffReminderDialog
          member={amit}
          trigger={
            <button type="button" className={buttonClass("whatsapp")}>
              <WhatsAppIcon size={16} />
              Notify all overdue on WhatsApp
            </button>
          }
        />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {levels.map((l) => (
          <StatCard
            key={l}
            label={statLabels[l]}
            value={count(l)}
            valueClass={toneText[warningLevels[l].tone]}
          />
        ))}
      </div>

      <div role="group" aria-label="Filter warnings" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
          className={chipClass(filter === "all")}
        >
          All {open.length}
        </button>
        {levels.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={filter === l}
            onClick={() => setFilter(l)}
            className={chipClass(filter === l)}
          >
            {warningLevels[l].filter} {count(l)}
          </button>
        ))}
      </div>

      <section className="rounded-xl border border-line bg-white py-1 pl-4 sm:pl-5">
        {shown.length === 0 && (
          <p className="m-0 py-4 text-sm text-ink-muted">Nothing here. Every deadline is on track.</p>
        )}
        {shown.map((w) => {
          const lv = warningLevels[w.level];
          const m = staffById(w.who);
          return (
            <div
              key={w.id}
              className={cn(
                "grid grid-cols-[6px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-line-soft py-3.5 pr-4 last:border-b-0",
                admin ? "lg:grid-cols-[6px_minmax(0,1fr)_170px_160px_auto]" : "lg:grid-cols-[6px_minmax(0,1fr)_170px_160px]",
              )}
            >
              <span
                aria-hidden="true"
                className="row-span-4 self-stretch rounded-[3px] lg:row-span-1"
                style={{ background: toneFill[lv.tone] }}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={lv.tone} className="px-2 py-0.5 font-bold">
                    {lv.label}
                  </Pill>
                  <b className="text-sm">{w.title}</b>
                </div>
                <div className="mt-[3px] text-[12.5px] text-ink-muted">
                  {w.project} · deadline {w.deadline}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Avatar initials={m.initials} tone={m.tone} size={28} />
                <span className="text-[13px]">{m.name}</span>
              </div>
              <div>
                <div
                  className={cn(
                    "text-[13px] font-bold",
                    w.level === "upcoming" ? "text-ink-body" : toneText[lv.tone],
                  )}
                >
                  {w.when}
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-[5px] w-full rounded-full bg-track">
                    <div className="h-[5px] rounded-full bg-info" style={{ width: `${w.progress}%` }} />
                  </div>
                  <span className="text-xs">{w.progress}%</span>
                </div>
              </div>
              {admin && (
              <div className="flex flex-wrap gap-1.5">
                <StaffReminderDialog
                  member={m}
                  trigger={
                    <button type="button" className={buttonClass("whatsapp", "sm")}>
                      <WhatsAppIcon size={16} />
                      Remind
                    </button>
                  }
                />
                <AllotWorkDialog
                  staffName={m.name}
                  trigger={
                    <button type="button" className={buttonClass("outline", "sm")}>
                      Progress
                    </button>
                  }
                />
                <button
                  type="button"
                  onClick={() => setDone((d) => [...d, w.id])}
                  className={buttonClass("outline", "sm")}
                >
                  Done
                </button>
              </div>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}
