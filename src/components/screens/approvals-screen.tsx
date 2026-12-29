import { Suspense } from "react";

import { ApprovalsTable } from "@/components/approvals/approvals-table";
import { AuthorityGuideDialog } from "@/components/approvals/info-dialogs";
import { NewProjectDialog } from "@/components/approvals/project-dialogs";
import { InfoIcon, PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card, StatCard } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";
import { getSavedProjects } from "@/lib/projects";
import type { Workspace } from "@/lib/workspace";

/** Not worked out yet: they need stage, NOC and client update records. */
const figures = [
  "Average time to building permission",
  "NOCs pending",
  "Clients not updated in 14 days",
];

function ListMessage({ children }: { children: string }) {
  return <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{children}</Card>;
}

async function ProjectList() {
  const projects = await getSavedProjects();
  if ("error" in projects) return <ListMessage>{projects.error}</ListMessage>;
  return <ApprovalsTable projects={projects} />;
}

/** 3.1 Projects list, for admin or staff. */
export function ApprovalsScreen({ ws }: { ws: Workspace }) {
  return (
    <PageMain>
      <PageHeader
        eyebrow={`All projects · ${ws === "admin" ? "municipal approval tracking, Pune District" : "view only · the admin creates, edits and deletes projects"}`}
        title="Projects"
        actions={
          <>
            <AuthorityGuideDialog
              trigger={
                <button type="button" className={buttonClass("outline")}>
                  <InfoIcon size={16} />
                  Authority guide
                </button>
              }
            />
            {ws === "admin" && (
              <NewProjectDialog
                trigger={
                  <button type="button" className={buttonClass("primary")}>
                    <PlusIcon size={16} />
                    New project
                  </button>
                }
              />
            )}
          </>
        }
      />
      <Suspense fallback={<ListMessage>Loading projects…</ListMessage>}>
        <ProjectList />
      </Suspense>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {figures.map((label) => (
          <StatCard key={label} label={label} value="–" valueClass="text-[30px] text-ink-muted" />
        ))}
      </div>
    </PageMain>
  );
}
