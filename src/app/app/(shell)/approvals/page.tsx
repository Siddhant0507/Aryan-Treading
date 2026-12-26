import type { Metadata } from "next";

import { ApprovalsScreen } from "@/components/screens/approvals-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Approvals" };

/** 13.4 Staff approvals: view, add and edit. */
export default function StaffApprovalsPage() {
  return (
    <>
      <StaffTopBar title="Approvals" />
      <ApprovalsScreen ws="staff" />
    </>
  );
}
