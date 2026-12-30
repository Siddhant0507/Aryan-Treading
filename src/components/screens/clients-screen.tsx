import Link from "next/link";
import { Suspense } from "react";

import { ClientsGrid } from "@/components/clients/clients-grid";
import { ClientDialog } from "@/components/clients/saved-client-dialogs";
import { PlusIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";
import { getClients } from "@/lib/clients";
import { workspacePaths, type Workspace } from "@/lib/workspace";

function ListMessage({ children }: { children: string }) {
  return <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{children}</Card>;
}

async function ClientList() {
  const clients = await getClients();
  if ("error" in clients) return <ListMessage>{clients.error}</ListMessage>;
  return <ClientsGrid clients={clients} />;
}

/** 5.1 Clients: contact details and projects of each. */
export function ClientsScreen({ ws }: { ws: Workspace }) {
  const templates = workspacePaths(ws).templates;
  return (
    <PageMain>
      <PageHeader
        eyebrow={ws === "admin" ? "Contact details and projects · no client login needed" : "You can view, add and edit clients"}
        title="Clients"
        actions={
          <>
            {templates && (
              <Link href={templates} className={buttonClass("outline")}>
                <WhatsAppIcon size={16} />
                WhatsApp templates
              </Link>
            )}
            <ClientDialog
              trigger={
                <button type="button" className={buttonClass("primary")}>
                  <PlusIcon size={16} />
                  Add client
                </button>
              }
            />
          </>
        }
      />
      <Suspense fallback={<ListMessage>Loading clients…</ListMessage>}>
        <ClientList />
      </Suspense>
    </PageMain>
  );
}
