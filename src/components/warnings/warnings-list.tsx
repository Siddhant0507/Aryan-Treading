"use client";

import { Suspense, use, useState } from "react";

import { WhatsAppIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, chipClass } from "@/components/kit/buttons";
import { Card, StatCard } from "@/components/kit/card";
import { Bar } from "@/components/kit/progress";
import { toneFill, toneText } from "@/components/kit/tone";
import { useWorkspace } from "@/components/shared/workspace";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { useTasks } from "@/components/tasks/use-tasks";
import type { BoardTask } from "@/lib/data/tasks";
import { urgentDays, warningLevel, warningLevels, type WarningLevel } from "@/lib/data/warnings";
import { initials } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";

type Filter = "all" | WarningLevel;
type Warning = { task: BoardTask; level: WarningLevel };

const levels = Object.keys(warningLevels) as WarningLevel[];

/** The reminder a staff member gets, listing all their tasks on this page. */
function reminder(name: string, theirs: Warning[]) {
  const list = theirs
    .map(({ task: t }, i) => `${i + 1}. ${t.title} · ${t.project.name} · ${t.when} (${t.deadline})`)
    .join("\n");
  return `Hi ${name.split(" ")[0]},\n\nReminder from Laxmi Associates about your work:\n\n${list}\n\nPlease update your progress in the app today.`;
}

/** 7.1 Alert banner, level counts, filters and the deadline rows. */
export function WarningsList({ phones }: { phones: Promise<Record<string, string>> }) {
  return (
    <Suspense fallback={<p className="m-0 text-sm text-ink-muted">Loading warnings…</p>}>
      <Warnings phones={phones} />
    </Suspense>
  );
}

function Warnings({ phones: phonesPromise }: { phones: Promise<Record<string, string>> }) {
  const phones = use(phonesPromise);
  const { admin } = useWorkspace();
  const { tasks, move, moveError, loadError } = useTasks();
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  if (loadError) {
    return (
      <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{loadError}</Card>
    );
  }

  // Already earliest deadline first.
  const warnings = tasks.flatMap((task): Warning[] => {
    const level = warningLevel(task);
    return level ? [{ task, level }] : [];
  });
  const count = (l: WarningLevel) => warnings.filter((w) => w.level === l).length;
  const shown = warnings.filter((w) => filter === "all" || w.level === filter);
  const open = tasks.find((t) => t.id === openId);

  const pressing = warnings.filter((w) => w.level !== "upcoming");
  const perPerson = new Map<string, { name: string; n: number }>();
  for (const { task } of pressing) {
    const key = task.who?.id ?? "nobody";
    const n = perPerson.get(key)?.n ?? 0;
    perPerson.set(key, { name: task.who?.name ?? "Not allotted", n: n + 1 });
  }
  const people = [...perPerson.values()].sort((a, b) => b.n - a.n);

  return (
    <>
      {moveError && (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {moveError}
        </p>
      )}
      {pressing.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3.5 rounded-[10px] border border-[#F5C2BD] bg-danger-soft px-4 py-3.5 text-[#7A1A12]"
        >
          <span aria-hidden="true" className="text-xl">
            🚨
          </span>
          <span className="min-w-[220px] flex-1 text-sm break-words">
            <b>
              {count("critical")} overdue and {count("urgent")} due within {urgentDays} days.
            </b>{" "}
            {people.map((p) => `${p.name}: ${p.n}`).join(" · ")}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {levels.map((l) => (
          <StatCard
            key={l}
            label={warningLevels[l].stat}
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
          All {warnings.length}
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
          <p className="m-0 py-4 text-sm text-ink-muted">
            {warnings.length === 0
              ? "No task is overdue or due in the next 7 days."
              : "Nothing at this level."}
          </p>
        )}
        {shown.map(({ task: t, level }) => {
          const lv = warningLevels[level];
          const phone = t.who && phones[t.who.id];
          const remind =
            t.who &&
            phone &&
            whatsappLink(
              phone,
              reminder(t.who.name, warnings.filter((w) => w.task.who?.id === t.who!.id)),
            );
          const done = t.checklist.filter((c) => c.done).length;
          return (
            <div
              key={t.id}
              className={cn(
                "grid grid-cols-[6px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-b border-line-soft py-3.5 pr-4 last:border-b-0",
                admin
                  ? "lg:grid-cols-[6px_minmax(0,1fr)_160px_150px_250px]"
                  : "lg:grid-cols-[6px_minmax(0,1fr)_170px_160px]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "self-stretch rounded-[3px] lg:row-span-1",
                  admin ? "row-span-4" : "row-span-3",
                )}
                style={{ background: toneFill[lv.tone] }}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={lv.tone} className="px-2 py-0.5 font-bold">
                    {lv.label}
                  </Pill>
                  <b className="min-w-0 text-sm break-words">{t.title}</b>
                </div>
                <div className="mt-[3px] text-[12.5px] break-words text-ink-muted">
                  {[t.project.name, t.topic, `deadline ${t.deadline}`].filter(Boolean).join(" · ")}
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-2">
                {t.who && <Avatar initials={initials(t.who.name)} tone="info" size={28} />}
                <span className="min-w-0 text-[13px] break-words">{t.who?.name ?? "Not allotted"}</span>
              </div>
              <div>
                <div
                  className={cn(
                    "text-[13px] font-bold",
                    level === "upcoming" ? "text-ink-body" : toneText[lv.tone],
                  )}
                >
                  {t.when}
                </div>
                {t.checklist.length > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <Bar
                      value={(done / t.checklist.length) * 100}
                      tone="info"
                      height={5}
                      label={`${t.title}: checklist done`}
                      className="flex-1"
                    />
                    <span className="text-xs">
                      {done}/{t.checklist.length}
                    </span>
                  </div>
                ) : (
                  <div className="text-xs text-ink-muted">{t.column}</div>
                )}
              </div>
              {admin && (
                <div className="flex flex-wrap gap-1.5 lg:justify-end">
                  {remind && (
                    <a
                      href={remind}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Remind ${t.who!.name} on WhatsApp`}
                      className={buttonClass("whatsapp", "sm")}
                    >
                      <WhatsAppIcon size={16} />
                      Remind
                    </a>
                  )}
                  <button
                    type="button"
                    aria-label={`Open ${t.title}`}
                    onClick={() => setOpenId(t.id)}
                    className={buttonClass("outline", "sm")}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    aria-label={`Mark ${t.title} as done`}
                    onClick={() => move(t.id, "Done")}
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

      {open && (
        <TaskDialog key={open.id} task={open} readOnly={!admin} onClose={() => setOpenId(null)} />
      )}
    </>
  );
}
