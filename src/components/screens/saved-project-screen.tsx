import { AuthorityGuideDialog } from "@/components/approvals/info-dialogs";
import { ProjectMenu } from "@/components/approvals/project-menu";
import { SavedApprovalTrack } from "@/components/approvals/approval-track";
import { UpdateProjectStageDialog } from "@/components/approvals/project-dialogs";
import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { InfoIcon } from "@/components/icons";
import { Pill } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Card, SectionCard } from "@/components/kit/card";
import { Breadcrumb, PageMain } from "@/components/kit/page";
import { projectStatuses, stageStates } from "@/lib/project-options";
import type { ProjectUpdate, SavedProject } from "@/lib/projects";
import { workspacePaths, type Workspace } from "@/lib/workspace";

function Details({ rows }: { rows: [label: string, value: string | null][] }) {
  return (
    <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[13px] text-ink-muted">{label}</dt>
          <dd className="m-0 text-sm font-medium break-words">{value ?? "Not added"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 3.6 A project stored in Supabase: approval track, client and site. */
export function SavedProjectScreen({
  project: p,
  updates,
  ws,
}: {
  project: SavedProject;
  updates: ProjectUpdate[];
  ws: Workspace;
}) {
  const stages = stageStates(p);
  const status = projectStatuses.find((s) => s.value === p.status)!;
  return (
    <PageMain>
      <Breadcrumb
        items={[{ label: "Projects", href: workspacePaths(ws).projects }, { label: p.name }]}
      />
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <AuthorityTag id={p.authority} />
              <span className="text-[13px] text-ink-muted">
                {[p.buildingUse, p.floors].filter(Boolean).join(" · ")}
              </span>
              {p.status !== "active" && (
                <Pill tone={p.status === "hold" ? "warn" : "success"}>{status.label}</Pill>
              )}
            </div>
            <h1 className="mt-2 mb-1 text-[28px] leading-tight break-words sm:text-[32px]">
              {p.name}
            </h1>
            <div className="text-sm text-ink-muted">Lead: {p.lead ?? "Not chosen"}</div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AuthorityGuideDialog
              initial={p.authority}
              trigger={
                <button type="button" className={buttonClass("outline")}>
                  <InfoIcon size={16} />
                  Authority info
                </button>
              }
            />
            <ProjectMenu project={p} place="page" />
          </div>
        </div>
        <StagePills
          stages={stages.map((s) => s.state)}
          names={stages.map((s) => s.name)}
          className="mt-[18px]"
        />
      </Card>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard
          title="Approval track"
          actions={
            ws === "admin" && (
              <UpdateProjectStageDialog
                project={p}
                trigger={
                  <button type="button" className={buttonClass("primary", "sm")}>
                    Update stage
                  </button>
                }
              />
            )
          }
        >
          <SavedApprovalTrack project={p} updates={updates} />
        </SectionCard>
        <div className="flex flex-col gap-6">
          <SectionCard title="Client">
            <Details
              rows={[
                ["Name", p.client],
                ["WhatsApp", p.clientPhone],
                ["Email", p.clientEmail],
              ]}
            />
          </SectionCard>
          <SectionCard title="Site">
            <Details
              rows={[
                ["Location / village", p.location],
                ["Survey / CTS / Gat no.", p.surveyNo],
                ["Ward / zone", p.ward],
                ["Plot area", p.plotArea === null ? null : `${p.plotArea.toLocaleString("en-IN")} sq m`],
                ["Expected completion", p.completion],
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </PageMain>
  );
}
