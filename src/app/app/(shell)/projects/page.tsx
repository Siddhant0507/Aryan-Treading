import type { Metadata } from "next";

import { ApprovalsScreen } from "@/components/screens/approvals-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Projects" };

/** 13.4 Staff projects: view, add and edit. */
export default function StaffApprovalsPage() {
  return (
    <>
      <StaffTopBar title="Projects" />
      <ApprovalsScreen ws="staff" />
    </>
  );
}
