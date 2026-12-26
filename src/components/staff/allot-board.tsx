"use client";

import { useState } from "react";

import { EditIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { inputClass, Select } from "@/components/kit/form";
import { toneFill } from "@/components/kit/tone";
import { ComingSoon } from "@/components/shared/coming-soon";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { StaffReminderDialog } from "@/components/staff/staff-dialogs";
import { projectById, projects } from "@/lib/data/projects";
import { staff, staffById } from "@/lib/data/staff";
import { priorityTone, work, workStatuses, type WorkItem, type WorkStatus } from "@/lib/data/work";
import { cn } from "@/lib/utils";

const whenClass = {
  warn: "font-semibold text-warn",
  danger: "font-semibold text-danger",
  success: "font-semibold text-success",
  muted: "text-ink-muted",
};
const outlined = "border border-line bg-white";

function WorkRow({ w, onStatus }: { w: WorkItem; onStatus: (s: WorkStatus) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_36px_36px] items-center gap-3 border-t border-line-soft py-3 md:grid-cols-[minmax(0,1fr)_150px_140px_36px_36px]">
      <div className="col-span-3 md:col-span-1">
        <div className="flex flex-wrap items-center gap-2">
          <b className="text-sm">{w.title}</b>
          <Pill tone={priorityTone[w.priority]}>{w.priority}</Pill>
        </div>
        <div className="mt-0.5 text-[12.5px] text-ink-muted">{w.detail}</div>
      </div>
      <div className="text-[13px]">
        <div>Deadline {w.deadline}</div>
        <div className={whenClass[w.whenTone]}>{w.when}</div>
      </div>
      <select
        aria-label={`Status of ${w.title}`}
        value={w.status}
        onChange={(e) => onStatus(e.target.value as WorkStatus)}
        className={cn(inputClass, "col-span-3 h-9 text-[13px] md:col-span-1")}
      >
        {workStatuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <AllotWorkDialog
        staffName={staffById(w.who).name}
        trigger={
          <button type="button" aria-label={`Edit ${w.title}`} className={iconButtonClass(outlined)}>
            <EditIcon size={16} />
          </button>
        }
      />
      <ComingSoon feature="Deleting work">
        <button
          type="button"
          aria-label={`Delete ${w.title}`}
          className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
        >
          <TrashIcon size={16} />
        </button>
      </ComingSoon>
    </div>
  );
}

/** 6.2 Allotted work, one card per staff member, with filters. */
export function AllotBoard() {
  const [items, setItems] = useState(work);
  const [who, setWho] = useState("All staff");
  const [proj, setProj] = useState("All projects");
  const [status, setStatus] = useState("All statuses");

  const shown = items.filter(
    (w) =>
      (who === "All staff" || staffById(w.who).name === who) &&
      (proj === "All projects" || projectById(w.projectId)!.name === proj) &&
      (status === "All statuses" || w.status === status),
  );
  const people = staff.filter((s) => shown.some((w) => w.who === s.id));
  people.sort((a, b) => items.findIndex((w) => w.who === a.id) - items.findIndex((w) => w.who === b.id));

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Select
          aria-label="Staff"
          className="w-full sm:w-56"
          options={["All staff", ...staff.map((s) => s.name)]}
          value={who}
          onChange={(e) => setWho(e.target.value)}
        />
        <Select
          aria-label="Project"
          className="w-full sm:w-64"
          options={["All projects", ...projects.map((p) => p.name)]}
          value={proj}
          onChange={(e) => setProj(e.target.value)}
        />
        <Select
          aria-label="Status"
          className="w-full sm:w-48"
          options={["All statuses", ...workStatuses]}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
      </div>

      {people.length === 0 && (
        <Card>
          <p className="m-0 text-sm text-ink-muted">No work matches these filters.</p>
        </Card>
      )}

      {people.map((m) => {
        const all = items.filter((w) => w.who === m.id);
        const done = all.filter((w) => w.status === "Done").length;
        return (
          <Card key={m.id} className="p-4 sm:px-5 sm:py-4">
            <div className="mb-1.5 flex flex-wrap items-center gap-3">
              <Avatar initials={m.initials} tone={m.tone} size={36} />
              <div className="min-w-0 flex-1">
                <b>{m.name}</b> <span className="text-[13px] text-ink-muted">· {m.role}</span>
              </div>
              <span className="text-[13px] text-ink-muted">
                {done} of {all.length} done
              </span>
              <div className="h-1.5 w-[140px] rounded-full bg-track">
                <div
                  className="h-1.5 rounded-full"
                  style={{ width: `${(done / all.length) * 100}%`, background: toneFill[m.tone] }}
                />
              </div>
              <StaffReminderDialog
                member={m}
                trigger={
                  <button type="button" className={buttonClass("whatsapp", "sm")}>
                    <WhatsAppIcon size={16} />
                    WhatsApp reminder
                  </button>
                }
              />
            </div>
            {shown
              .filter((w) => w.who === m.id)
              .map((w) => (
                <WorkRow
                  key={w.id}
                  w={w}
                  onStatus={(s) =>
                    setItems((xs) => xs.map((x) => (x.id === w.id ? { ...x, status: s } : x)))
                  }
                />
              ))}
          </Card>
        );
      })}
    </>
  );
}
