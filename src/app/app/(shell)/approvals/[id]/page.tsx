import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectScreen } from "@/components/screens/project-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";
import { projectById, projects } from "@/lib/data/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/app/approvals/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: projectById(id)?.name ?? "Project" };
}

/** 13.5 Staff project detail. */
async function StaffProjectPageContent({ params }: PageProps<"/app/approvals/[id]">) {
  const { id } = await params;
  const project = projectById(id);
  if (!project) notFound();
  return (
    <>
      <StaffTopBar title="Project" backHref="/app/approvals" />
      <ProjectScreen project={project} ws="staff" />
    </>
  );
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function StaffProjectPage(props: PageProps<"/app/approvals/[id]">) {
  return (
    <Suspense fallback={null}>
      <StaffProjectPageContent {...props} />
    </Suspense>
  );
}
