import { Suspense } from "react";

import { ChecklistView } from "@/components/checklist/checklist-view";
import { PageMain } from "@/components/kit/page";
import { projectById, projects } from "@/lib/data/projects";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads `?project=` (the first project by default). Kept inside Suspense so the shell can prerender. */
async function ProjectChecklist({ searchParams }: { searchParams: SearchParams }) {
  const { project: id } = await searchParams;
  const project = (typeof id === "string" && projectById(id)) || projects[0];
  return <ChecklistView key={project.id} project={project} />;
}

/** 4.1 Document checklist. */
export function ChecklistScreen({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageMain>
      <Suspense fallback={<p className="m-0 text-sm text-ink-muted">Loading checklist…</p>}>
        <ProjectChecklist searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
