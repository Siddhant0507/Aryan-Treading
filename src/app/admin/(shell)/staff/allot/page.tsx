import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageMain } from "@/components/kit/page";
import { AllotBoard } from "@/components/staff/allot-board";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { StaffHeader } from "@/components/staff/staff-header";

export const metadata: Metadata = { title: "Allot work" };

/** 6.2 Allot work. */
export default function AllotWorkPage() {
  return (
    <PageMain>
      <StaffHeader
        action={
          <AllotWorkDialog
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Allot work
              </button>
            }
          />
        }
      />
      <AllotBoard />
    </PageMain>
  );
}
