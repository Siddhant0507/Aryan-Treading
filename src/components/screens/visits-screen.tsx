import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageHeader, PageMain } from "@/components/kit/page";
import { LogVisitDialog } from "@/components/visits/log-visit-dialog";
import { VisitsBoard } from "@/components/visits/visits-board";

/** 10.1 Site visits. */
export function VisitsScreen() {
  return (
    <PageMain>
      <PageHeader
        eyebrow="Site visit log and progress photos"
        title="Site visits"
        actions={
          <LogVisitDialog
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Log site visit
              </button>
            }
          />
        }
      />
      <VisitsBoard />
    </PageMain>
  );
}
