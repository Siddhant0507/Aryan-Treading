import { Suspense } from "react";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";
import { VisitDialog } from "@/components/visits/visit-form";
import { VisitsBoard } from "@/components/visits/visits-board";
import type { VisitOptions } from "@/lib/visit-options";
import { getVisitOptions, getVisits } from "@/lib/visits";
import type { Workspace } from "@/lib/workspace";

function ListMessage({ children }: { children: string }) {
  return <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{children}</Card>;
}

async function VisitList({ options }: { options: Promise<VisitOptions> }) {
  const loaded = await getVisits();
  if ("error" in loaded) return <ListMessage>{loaded.error}</ListMessage>;
  return <VisitsBoard {...loaded} options={options} />;
}

/** 10.1 Site visits. */
export function VisitsScreen({ ws }: { ws: Workspace }) {
  // Not awaited: only the popups need it.
  const options = getVisitOptions(ws);
  return (
    <PageMain>
      <PageHeader
        eyebrow="Site visit log and progress photos"
        title="Site visits"
        actions={
          <VisitDialog
            options={options}
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Log site visit
              </button>
            }
          />
        }
      />
      <Suspense fallback={<ListMessage>Loading site visits…</ListMessage>}>
        <VisitList options={options} />
      </Suspense>
    </PageMain>
  );
}
