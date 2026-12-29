"use client";

import { useState } from "react";

import { CloseIcon, PlusIcon } from "@/components/icons";
import { DatePicker, toIsoDay } from "@/components/kit/date-picker";
import { Dropdown } from "@/components/kit/dropdown";
import { Input } from "@/components/kit/form";
import { useToday } from "@/components/shared/today";
import {
  defaultNocs,
  maxStages,
  nocNames,
  stageDetail,
  stageStatuses,
  standardStages,
  type ProjectStage,
  type StageStatus,
} from "@/lib/project-options";
import type { SavedProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

const rowClass =
  "grid grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-3 px-3 py-2.5 sm:gap-x-3 sm:grid-cols-[28px_minmax(0,1fr)_150px_150px]";
const smallField = "h-[38px] gap-1.5 px-2 text-[13px] sm:px-3";

const isOpen = (s: ProjectStage) => s.status === "not_started" || s.status === "in_progress";

/** Approval stages and NOCs of a project. Sends "stages" (JSON) and one "nocs" per NOC. */
export function ProjectStageFields({ project }: { project?: SavedProject }) {
  const today = useToday("short");
  const [stages, setStages] = useState<ProjectStage[]>(
    () =>
      project?.stages ??
      standardStages.map(({ key, name }, i) => ({
        key,
        name,
        status: i === 0 ? "in_progress" : "not_started",
        date: i === 0 ? today : null,
      })),
  );
  const [nocs, setNocs] = useState<string[]>(project?.nocs ?? [...defaultNocs]);

  const change = (key: string, next: Partial<ProjectStage>) =>
    setStages((all) => all.map((s) => (s.key === key ? { ...s, ...next } : s)));

  const setStatus = (key: string, status: StageStatus) =>
    setStages((all) => {
      const next = all.map((s) => (s.key === key ? { ...s, status } : s));
      // Approving a stage opens the one after it.
      const following = next.findIndex(isOpen);
      if (status === "approved" && following > all.findIndex((s) => s.key === key)) {
        next[following] = { ...next[following], status: "in_progress" };
      }
      return next;
    });

  const addCustom = () =>
    setStages((all) => [
      ...all,
      { key: `custom-${Date.now().toString(36)}`, name: "", status: "not_started", date: null },
    ]);

  const current = stages.find(isOpen)?.key;
  const permissionNeeded = stages.find((s) => s.key === "bp")?.status !== "not_needed";

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0 sm:col-span-2">
      <legend className="mb-0.5 p-0 font-heading text-[17px] font-semibold">Approval stages</legend>
      <p className="m-0 text-[12.5px] text-ink-muted">
        {project
          ? "Change a stage's status, its date, or which stages this project needs. Daily progress inside a stage stays in Update stage on the project page."
          : "All three stages are on by default. Taking over a project mid-way? Set Building permission to Approved with its date, and the track starts at Plinth."}
      </p>
      <input
        type="hidden"
        name="stages"
        value={JSON.stringify(stages.map((s) => ({ ...s, date: toIsoDay(s.date ?? "") || null })))}
      />
      <div className="overflow-hidden rounded-[10px] border border-line">
        <div
          aria-hidden="true"
          className={cn(
            rowClass,
            "hidden border-b border-line-soft bg-panel py-2 text-[11.5px] font-semibold tracking-[0.04em] text-ink-muted uppercase sm:grid",
          )}
        >
          <span />
          <span>Stage</span>
          <span>Status</span>
          <span>Started / approved on</span>
        </div>
        {stages.map((s, i) => {
          const custom = !standardStages.some((x) => x.key === s.key);
          const label = s.name || `Custom stage ${i + 1}`;
          const off = s.status === "not_needed";
          return (
            <div key={s.key} className={cn(rowClass, i > 0 && "border-t border-line-soft")}>
              <input
                type="checkbox"
                checked={!off}
                onChange={(e) => setStatus(s.key, e.target.checked ? "not_started" : "not_needed")}
                aria-label={`Include ${label}`}
                className="size-[18px] accent-navy"
              />
              <div className={cn("col-span-2 flex min-w-0 items-center gap-2.5 sm:col-span-1", off && "opacity-60")}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-[26px] flex-none items-center justify-center rounded-[7px] text-[13px] font-semibold",
                    s.key === current ? "bg-navy text-white" : "bg-locked text-ink-body",
                  )}
                >
                  {i + 1}
                </span>
                {custom ? (
                  <>
                    <Input
                      autoFocus={!s.name}
                      required
                      maxLength={60}
                      value={s.name}
                      onChange={(e) => change(s.key, { name: e.target.value })}
                      aria-label={`Name of stage ${i + 1}`}
                      placeholder="e.g. Revised plan approval"
                      className={smallField}
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${label}`}
                      onClick={() => setStages((all) => all.filter((x) => x.key !== s.key))}
                      className="flex size-8 flex-none items-center justify-center rounded-lg text-ink-muted outline-none hover:bg-page hover:text-danger focus-visible:ring-2 focus-visible:ring-brand/50"
                    >
                      <CloseIcon size={16} />
                    </button>
                  </>
                ) : (
                  <span className="min-w-0">
                    <b className="text-sm">{s.name}</b>
                    <span className="block text-xs text-ink-muted">{stageDetail(s.key)}</span>
                  </span>
                )}
              </div>
              <div className="col-start-2 min-w-0 sm:col-start-auto">
                <Dropdown
                  aria-label={`${label} status`}
                  value={s.status}
                  onChange={(v) => setStatus(s.key, v as StageStatus)}
                  options={stageStatuses}
                  className={smallField}
                />
              </div>
              <DatePicker
                aria-label={`${label} start or approval date`}
                placeholder="Date"
                value={s.date ?? ""}
                onChange={(date) => change(s.key, { date: date || null })}
                disabled={off}
                className={smallField}
              />
            </div>
          );
        })}
        {stages.length < maxStages && (
          <button
            type="button"
            onClick={addCustom}
            className="flex w-full items-center gap-1.5 border-t border-line-soft px-3 py-2.5 text-left text-[13px] font-semibold text-brand outline-none hover:bg-panel focus-visible:bg-panel"
          >
            <PlusIcon size={16} />
            Add a custom stage, e.g. Revised plan approval
          </button>
        )}
      </div>
      {nocs.map((n) => (
        <input key={n} type="hidden" name="nocs" value={n} />
      ))}
      {permissionNeeded && (
        <>
          <div id="noc-label" className="mt-2 text-[13px] font-semibold text-ink-body">
            NOCs needed under Building permission
          </div>
          <div role="group" aria-labelledby="noc-label" className="flex flex-wrap gap-2">
            {nocNames.map((n) => {
              const on = nocs.includes(n);
              return (
                <label
                  key={n}
                  className={cn(
                    "inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px]",
                    on
                      ? "border-info bg-info-soft font-semibold text-info"
                      : "border-line-strong bg-white text-ink-body",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      // Kept in the design's order, whatever order they are picked in.
                      setNocs((all) => nocNames.filter((x) => (x === n ? !on : all.includes(x))))
                    }
                    className="size-[15px] accent-info"
                  />
                  {n}
                </label>
              );
            })}
          </div>
          <p className="m-0 text-[12.5px] text-ink-muted">
            The NOCs you pick are listed in the approval track.
          </p>
        </>
      )}
    </fieldset>
  );
}
