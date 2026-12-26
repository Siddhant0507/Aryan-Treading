import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectReportScreen } from "@/components/screens/project-report-screen";
import { projectById, projects } from "@/lib/data/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/admin/approvals/[id]/report">): Promise<Metadata> {
  const { id } = await params;
  return { title: `${projectById(id)?.short ?? "Project"} status report` };
}

async function ReportPageContent({ params }: PageProps<"/admin/approvals/[id]/report">) {
  const { id } = await params;
  const project = projectById(id);
  if (!project) notFound();
  return <ProjectReportScreen project={project} ws="admin" />;
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function ReportPage(props: PageProps<"/admin/approvals/[id]/report">) {
  return (
    <Suspense fallback={null}>
      <ReportPageContent {...props} />
    </Suspense>
  );
}
