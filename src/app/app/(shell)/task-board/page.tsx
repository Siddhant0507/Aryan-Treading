import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { PageHeader, PageMain } from "@/components/kit/page";
import { StaffTopBar } from "@/components/staff-app/staff-shell";
import { BoardOptionsProvider } from "@/components/tasks/board-options";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { TaskBoard } from "@/components/tasks/task-board";
import { getBoardOptions } from "@/lib/board";

export const metadata: Metadata = { title: "Task board" };

/** 9.3 The shared task board: staff add and move their own tasks. */
export default function StaffTaskBoardPage() {
  return (
    <BoardOptionsProvider options={getBoardOptions("staff")}>
      <StaffTopBar title="Task board" />
      <PageMain>
        <PageHeader
          eyebrow="Shared with the office · you can view, add and move your own tasks"
          title="Task board"
          actions={
            <NewTaskDialog
              trigger={
                <button type="button" className={buttonClass("primary")}>
                  <PlusIcon size={16} />
                  Add task
                </button>
              }
            />
          }
        />
        <TaskBoard />
      </PageMain>
    </BoardOptionsProvider>
  );
}
