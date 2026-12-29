import Link from "next/link";

import { ApprovalTrack } from "@/components/approvals/approval-track";
import { AuthorityGuideDialog, ImagesDialog } from "@/components/approvals/info-dialogs";
import { UpdateStageDialog } from "@/components/approvals/project-dialogs";
import { ProjectSideCards } from "@/components/approvals/project-side-cards";
import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { ChecklistIcon, ImageIcon, InfoIcon, PrintIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card, SectionCard } from "@/components/kit/card";
import { Breadcrumb, PageMain } from "@/components/kit/page";
import { Bar } from "@/components/kit/progress";
import type { Project } from "@/lib/data/projects";
import { staffById } from "@/lib/data/staff";
import { workspacePaths, type Workspace } from "@/lib/workspace";

/** 3.2 One project: header, approval track and the side cards. */
export function ProjectScreen({ project, ws }: { project: Project; ws: Workspace }) {
  const paths = workspacePaths(ws);
  const stageNumber = Math.min(3, project.stages.findIndex((s) => s !== "done") + 1 || 3);
  const reportHref = paths.report(project.id);
  return (
    <PageMain>
      <Breadcrumb items={[{ label: "Projects", href: paths.projects }, { label: project.name }]} />

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <AuthorityTag id={project.authority} />
              <span className="text-[13px] text-ink-muted">{project.use}</span>
            </div>
            <h1 className="mt-2 mb-1 text-[28px] leading-tight sm:text-[32px]">{project.name}</h1>
            <div className="text-sm text-ink-muted">
              {project.location.replace(" · ", ", ")} · {project.ward} · Lead:{" "}
              {staffById(project.lead).name} · Expected completion: {project.completion}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <AuthorityGuideDialog
              initial={project.authority}
              trigger={
                <button type="button" className={buttonClass("outline")}>
                  <InfoIcon size={16} />
                  Authority info
                </button>
              }
            />
            <ImagesDialog
              projectName={project.short}
              reportHref={reportHref}
              trigger={
                <button type="button" className={buttonClass("outline")}>
                  <ImageIcon size={16} />
                  Images
                </button>
              }
            />
            <Link href={reportHref} className={buttonClass("outline")}>
              <PrintIcon size={16} />
              Print report
            </Link>
            <Link href={paths.checklist(project.id)} className={buttonClass("gold")}>
              <ChecklistIcon size={16} />
              Document checklist
            </Link>
          </div>
        </div>
        <StagePills stages={project.stages} className="mt-[18px]" />
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard
          title="Approval track"
          actions={
            ws === "admin" && (
              <UpdateStageDialog
                projectName={project.short}
                trigger={
                  <button type="button" className={buttonClass("primary", "sm")}>
                    Update stage
                  </button>
                }
              />
            )
          }
        >
          <div className="mb-[18px]">
            <div className="mb-1.5 flex justify-between text-[13px]">
              <span>Overall · stage {stageNumber} of 3</span>
              <b>{project.progress}%</b>
            </div>
            <Bar value={project.progress} height={8} label="Overall progress" />
          </div>
          <ApprovalTrack project={project} viewOnly={ws === "staff"} />
        </SectionCard>
        <ProjectSideCards project={project} />
      </div>
    </PageMain>
  );
}
