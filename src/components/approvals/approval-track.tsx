import { Pill } from "@/components/kit/badges";
import { toneClass, type Tone } from "@/components/kit/tone";
import { stageNames } from "@/lib/data/authorities";
import {
  sharmaTrack,
  stageContents,
  type Project,
  type StageState,
  type TrackStep,
} from "@/lib/data/projects";
import { currentStage, stageStates } from "@/lib/project-options";
import type { ProjectUpdate, SavedProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

const stageBadge: Record<StageState, { label: string; tone: Tone }> = {
  done: { label: "Done", tone: "success" },
  active: { label: "In progress", tone: "info" },
  hold: { label: "On hold", tone: "warn" },
  idle: { label: "Locked", tone: "locked" },
};

const nocTone = { done: "success", active: "info", hold: "warn", na: "idle" } as const;

const stepDot: Record<TrackStep["state"], string> = {
  done: "bg-success-soft text-success",
  active: "bg-info-soft text-info",
  idle: "bg-idle text-ink-faint",
};

/** A generic stage 1 list for projects without a drawn track. */
function genericTrack(p: Project): TrackStep[] {
  const state = p.stages[0] === "done" ? "done" : "active";
  return [
    { title: "DP opinion and zone certificate", detail: "Town Planning", state: "done" },
    { title: "Building permission file submitted", detail: p.location, state: state === "done" ? "done" : "active" },
    { title: "NOCs under Building permission", detail: p.status, state },
    {
      title: "Building permission and commencement certificate issued",
      detail: state === "done" ? "Received" : "Expected after NOCs",
      state: state === "done" ? "done" : "idle",
    },
  ];
}

function StageHeader({
  number,
  title,
  sub,
  state,
  idleLabel,
}: {
  number: number;
  title: string;
  sub: string;
  state: StageState;
  /** Badge for an idle stage that isn't locked. */
  idleLabel?: string;
}) {
  const badge = stageBadge[state];
  const current = state === "active" || state === "hold";
  return (
    <div className="mb-1 flex items-center gap-3">
      <span
        className={cn(
          "flex size-8 flex-none items-center justify-center rounded-lg font-heading font-bold",
          current ? "bg-navy text-white" : state === "done" ? "bg-success-soft text-success" : "bg-track text-ink-muted",
        )}
      >
        {state === "done" ? "✓" : number}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="m-0 text-lg">{title}</h3>
        <div className="text-[12.5px] text-ink-muted">{sub}</div>
      </div>
      <Pill tone={badge.tone}>{(state === "idle" && idleLabel) || badge.label}</Pill>
    </div>
  );
}

function Steps({ steps }: { steps: TrackStep[] }) {
  return (
    <ol className="m-0 ml-2.5 list-none border-l-2 border-track py-0 pr-0 pl-5">
      {steps.map((s, i) => (
        <li key={`${i}-${s.title}`} className="flex gap-3 py-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-6 flex-none items-center justify-center rounded-full text-xs font-bold",
              stepDot[s.state],
            )}
          >
            {s.state === "done" ? "✓" : s.state === "active" ? "●" : ""}
          </span>
          <div className="min-w-0 flex-1">
            <div
              className={cn(
                "text-sm",
                s.state === "active" ? "font-semibold" : "font-medium",
                s.state === "idle" ? "text-ink-faint" : "text-ink",
              )}
            >
              {s.title}
              <span className="sr-only">
                {s.state === "done" ? ", done" : s.state === "active" ? ", in progress" : ", to do"}
              </span>
            </div>
            <div className="text-[12.5px] text-ink-muted">{s.detail}</div>
            {s.nocs && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.nocs.map((n) => (
                  <span
                    key={n.label}
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-semibold",
                      toneClass[nocTone[n.state]],
                    )}
                  >
                    {n.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

const lockedSub = [
  "",
  "Opens when building permission is approved",
  "Opens when plinth checking is done",
];

/** 3.3 The three-stage approval track: steps of the current stage, then what later stages hold. */
export function ApprovalTrack({
  project,
  viewOnly = false,
}: {
  project: Project;
  viewOnly?: boolean;
}) {
  const steps = project.id === "sharma-residence" ? sharmaTrack : genericTrack(project);
  return (
    <div className="flex flex-col gap-[22px]">
      {project.stages.map((state, i) => {
        const title = stageNames[i];
        if (i === 0) {
          return (
            <div key={title}>
              <StageHeader
                number={1}
                title={title}
                sub={`${viewOnly ? "View only · " : ""}Head of work · all NOCs are part of this stage · started 12 Nov`}
                state={state}
              />
              {state !== "done" && <Steps steps={steps} />}
            </div>
          );
        }
        return (
          <div key={title} className="border-t border-line-soft pt-[18px]">
            <StageHeader
              number={i + 1}
              title={title}
              sub={state === "idle" ? lockedSub[i] : state === "done" ? "Completed" : project.status}
              state={state}
            />
            <ul className="mt-1.5 mb-0 ml-[54px] p-0 text-[13.5px] leading-[1.9] text-ink-muted">
              {stageContents[i as 1 | 2].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

const updateTitle: Record<Exclude<ProjectUpdate["kind"], "note">, (stage: string) => string> = {
  started: (stage) => `${stage} started`,
  approved: (stage) => `${stage} approved`,
  hold: () => "Put on hold",
  resume: () => "Active again",
};

const laterContents: Record<string, string[]> = { plinth: stageContents[1], oc: stageContents[2] };

/** The approval track of a saved project: its stages, NOCs and recorded updates. */
export function SavedApprovalTrack({
  project,
  updates,
}: {
  project: SavedProject;
  updates: ProjectUpdate[];
}) {
  const stages = stageStates(project);
  const current = currentStage(project.stages)?.key;
  return (
    <div className="flex flex-col gap-[22px]">
      {stages.map((s, i) => {
        const locked = s.status === "not_started" && s.key !== current;
        const steps = updates
          .filter((u) => u.stageKey === s.key)
          .map((u): TrackStep => ({
            title: u.kind === "note" ? u.note! : updateTitle[u.kind](s.name),
            detail: [u.date, u.reference, u.kind !== "note" && u.note].filter(Boolean).join(" · "),
            state: u.kind === "approved" || s.state === "done" ? "done" : "active",
          }));
        const on = s.date ? ` ${s.date}` : "";
        const sub = locked
          ? `Opens when ${stages[i - 1].name.toLowerCase()} is approved`
          : s.status === "approved"
            ? `Approved${on}`
            : s.status === "in_progress"
              ? `Started${on}`
              : "Ready to start";
        const nocs = s.key === "bp" ? project.nocs : [];
        const contents = locked ? (laterContents[s.key] ?? []) : [];
        return (
          <div key={s.key} className={cn(i > 0 && "border-t border-line-soft pt-[18px]")}>
            <StageHeader
              number={i + 1}
              title={s.name}
              sub={sub}
              state={s.state}
              idleLabel={locked ? undefined : "Not started"}
            />
            {nocs.length > 0 && (
              <div className="mt-2 ml-11">
                <div className="text-[12.5px] text-ink-muted">NOCs needed</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {nocs.map((n) => (
                    <Pill key={n} tone="idle">
                      {n}
                    </Pill>
                  ))}
                </div>
              </div>
            )}
            {steps.length > 0 && <Steps steps={steps} />}
            {contents.length > 0 && (
              <ul className="mt-1.5 mb-0 ml-[54px] p-0 text-[13.5px] leading-[1.9] text-ink-muted">
                {contents.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
