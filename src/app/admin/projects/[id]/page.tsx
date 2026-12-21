import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectTabs } from "@/components/admin/project-tabs";
import {
  AdminMain,
  Breadcrumb,
  Pill,
  card,
  outlineButton,
} from "@/components/admin/ui";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  getProject,
  projectDetails,
  projects,
  workLogs,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata(
  props: PageProps<"/admin/projects/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  return { title: getProject(id)?.name ?? "Project" };
}

export default async function ProjectDetailPage(
  props: PageProps<"/admin/projects/[id]">,
) {
  const { id } = await props.params;
  const project = getProject(id);
  if (!project) notFound();

  const detail = projectDetails[project.id];
  const logs = workLogs.filter((l) => l.projectId === project.id);

  const facts = [
    detail?.stagesDone,
    detail?.start && `Start ${detail.start}`,
    `Due ${project.due}`,
    detail?.tonnage,
  ].filter(Boolean);

  return (
    <AdminMain>
      <Breadcrumb
        items={[
          { label: "Projects", href: "/admin/projects" },
          { label: project.name },
        ]}
      />

      <section
        className={cn(card, "flex flex-wrap justify-between gap-6 p-5 sm:p-6")}
      >
        <div className="min-w-0 flex-[1_1_420px]">
          <div className="flex flex-wrap items-center gap-2">
            <Pill status={project.status} />
            <span className="text-xs text-ink-muted">
              {project.type} contract{detail?.po ? ` · ${detail.po}` : ""}
            </span>
          </div>
          <h1 className="mt-2.5 mb-1 text-[26px] leading-tight font-bold sm:text-[32px]">
            {project.name}
          </h1>
          <div className="text-sm text-ink-muted">
            Customer: {project.customer.replace(" · ", ", ")}
            {detail?.contact ? ` · Contact: ${detail.contact}` : ""}
          </div>
          <div className="mt-5 flex items-center gap-4">
            <div
              role="progressbar"
              aria-label="Project progress"
              aria-valuenow={project.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 flex-1 rounded-md bg-track"
            >
              <div
                className={cn(
                  "h-3 rounded-md",
                  project.progress === 100 ? "bg-success-strong" : "bg-brand",
                )}
                style={{ width: `${project.progress}%` }}
              />
            </div>
            <span className="font-heading text-[28px] font-bold">
              {project.progress}%
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-ink-muted">
            {facts.map((f) => (
              <span key={f as string}>{f}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <Button asChild variant="outline" className={outlineButton}>
            <Link href={`/admin/projects/${project.id}/edit`}>
              Edit project
            </Link>
          </Button>
        </div>
      </section>

      <ProjectTabs
        projectName={project.name}
        stages={detail?.stages ?? []}
        logs={logs}
      />
    </AdminMain>
  );
}
