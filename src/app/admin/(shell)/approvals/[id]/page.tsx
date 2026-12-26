import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectScreen } from "@/components/screens/project-screen";
import { projectById, projects } from "@/lib/data/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/approvals/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: projectById(id)?.name ?? "Project" };
}

async function ProjectPageContent({ params }: PageProps<"/admin/approvals/[id]">) {
  const { id } = await params;
  const project = projectById(id);
  if (!project) notFound();
  return <ProjectScreen project={project} ws="admin" />;
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function ProjectPage(props: PageProps<"/admin/approvals/[id]">) {
  return (
    <Suspense fallback={null}>
      <ProjectPageContent {...props} />
    </Suspense>
  );
}
