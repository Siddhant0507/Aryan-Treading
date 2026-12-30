import type { Metadata } from "next";

import { VisitsScreen } from "@/components/screens/visits-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Site visits" };

/** 13.9 Staff site visits: no deleting visits. */
export default function StaffVisitsPage() {
  return (
    <>
      <StaffTopBar title="Site visits" />
      <VisitsScreen ws="staff" />
    </>
  );
}
