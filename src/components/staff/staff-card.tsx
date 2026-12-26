import { DeleteStaffDialog, StaffDialog } from "@/components/staff/staff-dialogs";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { EditIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass, iconButtonClass } from "@/components/kit/buttons";
import type { StaffMember } from "@/lib/data/staff";

function Count({ value, label, cls }: { value: number; label: string; cls: string }) {
  return (
    <div className="rounded-lg bg-panel p-2">
      <div className={`text-[17px] font-bold ${cls}`}>{value}</div>
      <div className="text-[11.5px] text-ink-muted">{label}</div>
    </div>
  );
}

const outlined = "border border-line bg-white";

/** 6.1 One staff member: contact, work counts and an Allot work button. */
export function StaffCard({ member: m }: { member: StaffMember }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line bg-white p-[18px]">
      <div className="flex items-center gap-3">
        <Avatar initials={m.initials} tone={m.tone} size={48} />
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold">{m.name}</div>
          <div className="text-[13px] text-ink-muted">{m.role}</div>
        </div>
        <StaffDialog
          member={m}
          trigger={
            <button type="button" aria-label={`Edit ${m.name}`} className={iconButtonClass(outlined)}>
              <EditIcon size={16} />
            </button>
          }
        />
        <DeleteStaffDialog
          member={m}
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
      <div className="text-[13px] leading-[1.7] text-ink-muted">
        {m.phone}
        <br />
        {m.email}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <Count value={m.allotted} label="Allotted" cls="text-ink" />
        <Count value={m.done} label="Done" cls="text-success" />
        <Count value={m.pending} label="Pending" cls="text-warn" />
      </div>
      <div className={`text-[12.5px] font-semibold ${m.overdue ? "text-danger" : "text-success"}`}>
        {m.overdue ? `⚠ ${m.overdue} overdue` : "On track"}
      </div>
      <AllotWorkDialog
        staffName={m.name}
        trigger={
          <button type="button" className={buttonClass("outline", "sm")}>
            <PlusIcon size={16} />
            Allot work
          </button>
        }
      />
    </article>
  );
}
