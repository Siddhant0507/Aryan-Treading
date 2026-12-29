import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectScreen } from "@/components/screens/project-screen";
import { SavedProjectScreen } from "@/components/screens/saved-project-screen";
import { projectById, projects } from "@/lib/data/projects";
import { getProjectUpdates, getSavedProject } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/admin/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: projectById(id)?.name ?? "Project" };
}

async function ProjectPageContent({ params }: PageProps<"/admin/projects/[id]">) {
  const { id } = await params;
  // Other screens still link to the sample projects, so look there first.
  const sample = projectById(id);
  const saved = sample ? null : await getSavedProject(id);
  if (!sample && !saved) notFound();
  const updates = saved ? await getProjectUpdates(saved.id) : [];
  const screen = sample ? (
    <ProjectScreen project={sample} ws="admin" />
  ) : (
    <SavedProjectScreen project={saved!} updates={updates} ws="admin" />
  );
  return screen;
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function ProjectPage(props: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense fallback={null}>
      <ProjectPageContent {...props} />
    </Suspense>
  );
}
