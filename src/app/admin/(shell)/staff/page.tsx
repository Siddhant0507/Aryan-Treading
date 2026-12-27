import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { StatCard } from "@/components/kit/card";
import { PageMain } from "@/components/kit/page";
import { StaffCard } from "@/components/staff/staff-card";
import { StaffHeader } from "@/components/staff/staff-header";
import { AddStaffDialog } from "@/components/staff/staff-login-dialogs";
import { StaffLogins } from "@/components/staff/staff-logins";
import { staff } from "@/lib/data/staff";

export const metadata: Metadata = { title: "Staff" };

/** 6.1 Staff members. */
export default function StaffPage() {
  const sum = (k: "allotted" | "done" | "pending") => staff.reduce((n, s) => n + s[k], 0);
  return (
    <PageMain>
      <StaffHeader
        action={
          <AddStaffDialog
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Add staff member
              </button>
            }
          />
        }
      />
      <StaffLogins />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total staff" value={staff.length} />
        <StatCard label="Work allotted" value={sum("allotted")} />
        <StatCard label="In progress" value={6} valueClass="text-info" />
        <StatCard label="Completed" value={14} valueClass="text-success" sub="this month" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((m) => (
          <StaffCard key={m.id} member={m} />
        ))}
      </div>
    </PageMain>
  );
}
