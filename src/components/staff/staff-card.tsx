import { EditIcon, KeyIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass, iconButtonClass } from "@/components/kit/buttons";
import {
  EditStaffDialog,
  RemoveStaffDialog,
  SetStaffPasswordDialog,
} from "@/components/staff/staff-login-dialogs";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { isOverdue, type BoardTask } from "@/lib/data/tasks";
import { initials } from "@/lib/initials";
import type { SavedStaff } from "@/lib/staff";

function Count({ value, label, cls }: { value: number; label: string; cls: string }) {
  return (
    <div className="rounded-lg bg-panel p-2">
      <div className={`text-[17px] font-bold ${cls}`}>{value}</div>
      <div className="text-[11.5px] text-ink-muted">{label}</div>
    </div>
  );
}

const outlined = "border border-line bg-white";

/** 6.1 One staff member: contact, task counts and an Allot work button. */
export function StaffCard({
  member: m,
  tasks,
}: {
  member: SavedStaff;
  /** Their tasks, or null when the board can't be loaded. */
  tasks: BoardTask[] | null;
}) {
  const done = tasks?.filter((t) => t.column === "Done").length ?? 0;
  const open = (tasks?.length ?? 0) - done;
  const overdue = tasks?.filter(isOverdue).length ?? 0;
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-white p-[18px]">
      <div className="flex items-center gap-3">
        <Avatar initials={initials(m.name)} tone="info" size={48} />
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold break-words">{m.name}</div>
          <div className="text-[13px] break-words text-ink-muted">
            {m.designation || "No designation added"}
          </div>
        </div>
        <EditStaffDialog
          member={m}
          trigger={
            <button type="button" aria-label={`Edit ${m.name}`} className={iconButtonClass(outlined)}>
              <EditIcon size={16} />
            </button>
          }
        />
        <RemoveStaffDialog
          member={m}
          openTasks={open}
          trigger={
            <button
              type="button"
              aria-label={`Remove ${m.name}`}
              className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
            >
              <TrashIcon size={16} />
            </button>
          }
        />
      </div>
      <div className="text-[13px] leading-[1.7] break-words text-ink-muted">
        <div>{m.phone || "No phone added"}</div>
        <div>{m.email}</div>
      </div>
      {tasks && (
        <>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Count value={tasks.length} label="Allotted" cls="text-ink" />
            <Count value={done} label="Done" cls="text-success" />
            <Count value={open} label="Pending" cls="text-warn" />
          </div>
          <div
            className={`text-[12.5px] font-semibold ${overdue ? "text-danger" : open ? "text-success" : "text-ink-muted"}`}
          >
            {overdue ? `⚠ ${overdue} overdue` : open ? "On track" : "No pending tasks"}
          </div>
        </>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        <NewTaskDialog
          assignee={m.id}
          trigger={
            <button type="button" className={buttonClass("outline", "sm", "flex-1")}>
              <PlusIcon size={16} />
              Allot work
            </button>
          }
        />
        <SetStaffPasswordDialog
          staffId={m.id}
          name={m.name}
          trigger={
            <button type="button" className={buttonClass("outline", "sm", "flex-1")}>
              <KeyIcon size={16} />
              Set password
            </button>
          }
        />
      </div>
    </article>
  );
}
