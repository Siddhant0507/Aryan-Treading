import type { Workspace } from "@/lib/workspace";

import { ApprovalsTable } from "@/components/approvals/approvals-table";
import { AuthorityGuideDialog } from "@/components/approvals/info-dialogs";
import { NewProjectDialog } from "@/components/approvals/project-dialogs";
import { InfoIcon, PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { StatCard } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";

/** 3.1 Approvals list, for admin or staff. */
export function ApprovalsScreen({ ws }: { ws: Workspace }) {
  return (
    <PageMain>
      <PageHeader
        eyebrow={`Municipal approval tracking · ${ws === "admin" ? "Pune District" : "you can view, add and edit"}`}
        title="Approvals"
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
            <NewProjectDialog
              trigger={
                <button type="button" className={buttonClass("primary")}>
                  <PlusIcon size={16} />
                  New project
                </button>
              }
            />
          </>
        }
      />
      <ApprovalsTable />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="Average time to building permission"
          value="74 days"
          sub="PCMC 61 · PMRDA 88 · Nagar Parishad 70"
          valueClass="text-[30px]"
        />
        <StatCard
          label="NOCs pending"
          value="7"
          sub="across 3 projects"
          valueClass="text-[30px] text-warn"
        />
        <StatCard
          label="Clients not updated in 14 days"
          value="2"
          sub="Talegaon Row Houses, Patil Bungalow"
          valueClass="text-[30px] text-danger"
        />
      </div>
    </PageMain>
  );
}
