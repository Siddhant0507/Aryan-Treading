import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageMain } from "@/components/kit/page";
import { AllotBoard } from "@/components/staff/allot-board";
import { StaffHeader } from "@/components/staff/staff-header";
import { BoardOptionsProvider } from "@/components/tasks/board-options";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { getBoardOptions } from "@/lib/board";

export const metadata: Metadata = { title: "Allot work" };

/** 6.2 Allot work: the task board's tasks, listed by staff member. */
export default function AllotWorkPage() {
  return (
    <BoardOptionsProvider options={getBoardOptions("admin")}>
      <PageMain>
        <StaffHeader
          action={
            <NewTaskDialog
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
    </BoardOptionsProvider>
  );
}
