"use client";

import { useState } from "react";

import { EditIcon, TrashIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Select } from "@/components/kit/form";
import { SitePicture } from "@/components/kit/illustrations";
import { Bar } from "@/components/kit/progress";
import { FormDialog } from "@/components/shared/form-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import { LogVisitDialog } from "@/components/visits/log-visit-dialog";
import { staff, staffById } from "@/lib/data/staff";
import { visits } from "@/lib/data/visits";

const outlined = "border border-line bg-white";

/** 10.1 Visit log with project and staff filters. */
export function VisitsBoard() {
  const { admin } = useWorkspace();
  const [proj, setProj] = useState("All projects");
  const [who, setWho] = useState("All staff");
  const projectNames = [...new Set(visits.map((v) => v.project))];
  const shown = visits.filter(
    (v) =>
      (proj === "All projects" || v.project === proj) &&
      (who === "All staff" || staffById(v.who).name === who),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Select
          aria-label="Project"
          className="w-full sm:w-64"
          options={["All projects", ...projectNames]}
          value={proj}
          onChange={(e) => setProj(e.target.value)}
        />
        <Select
          aria-label="Staff"
          className="w-full sm:w-52"
          options={["All staff", ...staff.map((s) => s.name)]}
          value={who}
          onChange={(e) => setWho(e.target.value)}
        />
        <span className="text-sm text-ink-muted sm:ml-auto">
          This month: <b className="text-ink">7 visits</b> · Total 41
        </span>
      </div>

      {shown.length === 0 && (
        <Card>
          <p className="m-0 text-sm text-ink-muted">No visits match these filters.</p>
        </Card>
      )}

      {shown.map((v) => {
        const m = staffById(v.who);
        return (
          <article
            key={v.id}
            className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-white px-5 py-[18px] md:grid-cols-[180px_minmax(0,1fr)] md:gap-5 xl:grid-cols-[180px_minmax(0,1fr)_220px]"
          >
            <div>
              <div className="font-heading text-lg font-bold">{v.date}</div>
              <div className="mt-2 flex items-center gap-2">
                <Avatar initials={m.initials} tone={m.tone} size={28} />
                <span className="text-[13px]">{m.name}</span>
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <b>{v.project}</b>
                <Pill tone="info">{v.stage}</Pill>
              </div>
              <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.55]">{v.observations}</p>
              {v.issue && (
                <p className="mt-1.5 mb-0 text-[13px] text-danger">
                  <b>Issue:</b> {v.issue}
                </p>
              )}
              {v.photos > 0 && (
                <div className="mt-2.5 flex gap-2">
                  {Array.from({ length: v.photos }, (_, i) => (
                    <SitePicture key={i} kind="site" label={`Site photo ${i + 1}`} className="w-[120px]" />
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 text-[13px] md:col-start-2 xl:col-start-auto">
              <div>Construction complete</div>
              <div className="flex items-center gap-2">
                <Bar value={v.complete} tone="info" height={6} label="Construction complete" className="flex-1" />
                <b>{v.complete}%</b>
              </div>
              <div>
                Next visit: <b>{v.next}</b>
              </div>
              <div className="mt-1 flex gap-1.5">
                <LogVisitDialog
                  visit={v}
                  trigger={
                    <button type="button" aria-label={`Edit visit of ${v.date}`} className={iconButtonClass(outlined)}>
                      <EditIcon size={16} />
                    </button>
                  }
                />
                {admin && (
                <FormDialog
                  trigger={
                    <button
                      type="button"
                      aria-label={`Delete visit of ${v.date}`}
                      className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
                    >
                      <TrashIcon size={16} />
                    </button>
                  }
                  title="Delete this visit?"
                  width={480}
                  confirmLabel="Delete visit"
                  confirmFeature="Deleting site visits"
                  confirmVariant="danger"
                >
                  <p className="m-0 text-sm leading-[1.55] text-ink-body">
                    The {v.date} visit to {v.project}, with its photos, will be removed.
                  </p>
                </FormDialog>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
