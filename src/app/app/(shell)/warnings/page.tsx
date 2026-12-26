import type { Metadata } from "next";

import { WarningsScreen } from "@/components/screens/warnings-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Timeline warnings" };

/** 13.8 Staff timeline warnings: view only. */
export default function StaffWarningsPage() {
  return (
    <>
      <StaffTopBar title="Timeline warnings" />
      <WarningsScreen ws="staff" />
    </>
  );
}
