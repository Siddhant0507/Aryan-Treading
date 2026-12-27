import type { Metadata } from "next";

import { DeskHome } from "@/components/staff-app/desk-home";
import { UserText } from "@/components/shared/current-user";
import { TodayText } from "@/components/shared/today";
import { MyWorkList } from "@/components/staff-app/my-work-list";
import { StaffBody, StaffTopBar } from "@/components/staff-app/staff-shell";
import { myWork } from "@/lib/data/my-work";

export const metadata: Metadata = { title: "My work" };

/** 12.1 / 13.1 Staff home: phone list below 1024px, desktop home above. */
export default function StaffHomePage() {
  const open = myWork.filter((w) => w.status !== "Done");
  const overdue = open.filter((w) => w.when.includes("overdue")).length;
  const today = open.filter((w) => w.when === "Due today").length;
  return (
    <>
      <StaffTopBar title="My work" />
      <div className="lg:hidden">
      <StaffBody>
        <div>
          <div className="text-[13px] text-ink-muted"><TodayText style="day" /></div>
          <div className="font-heading text-2xl font-bold">Hi <UserText field="firstName" /></div>
        </div>
        {overdue + today > 0 && (
          <div role="alert" className="rounded-[10px] bg-danger-soft p-3 text-[13.5px] text-[#7A1A12]">
            <b>
              🚨 {overdue} overdue, {today} due today.
            </b>{" "}
            Update progress so the office can see it.
          </div>
        )}
        <MyWorkList />
      </StaffBody>
      </div>
      <div className="hidden lg:block">
        <DeskHome />
      </div>
    </>
  );
}
