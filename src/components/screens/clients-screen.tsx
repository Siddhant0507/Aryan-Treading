import Link from "next/link";

import { NewProjectDialog } from "@/components/approvals/project-dialogs";
import { ClientsGrid } from "@/components/clients/clients-grid";
import { PlusIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageHeader, PageMain } from "@/components/kit/page";
import { workspacePaths, type Workspace } from "@/lib/workspace";

/** 5.1 Clients: contact details and the updates sent to each. */
export function ClientsScreen({ ws }: { ws: Workspace }) {
  const templates = workspacePaths(ws).templates;
  return (
    <PageMain>
      <PageHeader
        eyebrow={`Client notifications · ${ws === "admin" ? "no client login needed" : "you can view, add and edit"}`}
        title="Clients"
        actions={
          <>
            {templates && (
              <Link href={templates} className={buttonClass("outline")}>
                <WhatsAppIcon size={16} />
                WhatsApp templates
              </Link>
            )}
            {ws === "admin" && (
              <NewProjectDialog
                trigger={
                  <button type="button" className={buttonClass("primary")}>
                    <PlusIcon size={16} />
                    New project and client
                  </button>
                }
              />
            )}
          </>
        }
      />
      <ClientsGrid />
    </PageMain>
  );
}
