import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageMain } from "@/components/kit/page";
import { StaffHeader } from "@/components/staff/staff-header";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { TaskBoard } from "@/components/tasks/task-board";

export const metadata: Metadata = { title: "Task board" };

/** 6.5 Task board shared by admin and staff. */
export default function TaskBoardPage() {
  return (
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
      <TaskBoard />
    </PageMain>
  );
}
