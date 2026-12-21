import type { Metadata } from "next";

import { CreateTaskDialog } from "@/components/admin/dialogs";
import { BoardView } from "@/components/admin/board-view";
import { FormSelect } from "@/components/admin/form-select";
import {
  AdminMain,
  Avatar,
  PageHeader,
  chipClass,
  inputClass,
  primaryButton,
} from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { people, type PersonId } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Task board" };

const assignees: PersonId[] = ["RP", "AD", "SY", "VS"];

export default function TaskBoardPage() {
  return (
    <AdminMain>
      <PageHeader
        eyebrow="All active projects · Sprint 20 Dec to 3 Jan"
        title="Task board"
        actions={
          <CreateTaskDialog>
            <Button className={primaryButton}>+ Create task</Button>
          </CreateTaskDialog>
        }
      />

      {/* Filters (design only) */}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="task-search" className="sr-only">
          Search tasks
        </label>
        <Input
          id="task-search"
          placeholder="Search tasks"
          className={`${inputClass} sm:w-60`}
        />
        <FormSelect
          ariaLabel="Project"
          options={[
            "All projects",
            "Metro canopy",
            "PEB warehouse",
            "Metro depot",
          ]}
          className="w-full sm:w-[200px]"
        />
        <div className="flex pl-2">
          {assignees.map((id) => (
            <ComingSoon key={id} feature="Filtering by assignee">
              <button
                type="button"
                aria-label={`Filter by ${people[id].name}`}
                className="-ml-2 rounded-full border-2 border-white"
              >
                <Avatar person={id} size={32} />
              </button>
            </ComingSoon>
          ))}
        </div>
        <div
          role="group"
          aria-label="Quick filters"
          className="flex flex-wrap gap-2 lg:ml-auto"
        >
          {["Only my tasks", "Due this week", "Blocked"].map((label) => (
            <ComingSoon key={label} feature="Quick filters">
              <button
                type="button"
                className={chipClass(label === "Due this week")}
              >
                {label}
              </button>
            </ComingSoon>
          ))}
        </div>
      </div>

      <BoardView />

      <p className="m-0 text-[13px] text-ink-muted">
        Drag a card between columns to change its status (on a phone, press and
        hold a card and drop it on a tab). Moving to Done sets progress to 100%.
      </p>
    </AdminMain>
  );
}
