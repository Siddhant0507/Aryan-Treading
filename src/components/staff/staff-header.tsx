import type { ReactNode } from "react";

import { PageHeader } from "@/components/kit/page";
import { SectionTabs } from "@/components/kit/section-tabs";

const sections = [
  { href: "/admin/task-board", label: "Task board" },
  { href: "/admin/staff", label: "Staff members" },
  { href: "/admin/staff/allot", label: "Allot work" },
];

/** Title and sub-tabs shared by Task board, Staff members and Allot work. */
export function StaffHeader({ action }: { action: ReactNode }) {
  return (
    <>
      <PageHeader eyebrow="Your team" title="Staff and work" actions={action} />
      <SectionTabs items={sections} />
    </>
  );
}
