import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectScreen } from "@/components/screens/project-screen";
import { SavedProjectScreen } from "@/components/screens/saved-project-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";
import { projectById, projects } from "@/lib/data/projects";
import { getProjectUpdates, getSavedProject } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/app/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: projectById(id)?.name ?? "Project" };
}

/** 13.5 Staff project detail. */
async function StaffProjectPageContent({ params }: PageProps<"/app/projects/[id]">) {
  const { id } = await params;
  // Other screens still link to the sample projects, so look there first.
  const sample = projectById(id);
  const saved = sample ? null : await getSavedProject(id);
  if (!sample && !saved) notFound();
  const updates = saved ? await getProjectUpdates(saved.id) : [];
  const screen = sample ? (
    <ProjectScreen project={sample} ws="staff" />
  ) : (
    <SavedProjectScreen project={saved!} updates={updates} ws="staff" />
  );
  return (
    <>
      <StaffTopBar title="Project" backHref="/app/projects" />
      {screen}
    </>
  );
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function StaffProjectPage(props: PageProps<"/app/projects/[id]">) {
  return (
    <Suspense fallback={null}>
      <StaffProjectPageContent {...props} />
    </Suspense>
  );
}
