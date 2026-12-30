import type { Metadata } from "next";

import { StaffBody, StaffTopBar } from "@/components/staff-app/staff-shell";
import { LogVisitForm } from "@/components/visits/visit-form";
import { getVisitOptions } from "@/lib/visits";

export const metadata: Metadata = { title: "Log site visit" };

/** 12.3 Log a site visit from the phone. */
export default function StaffLogVisitPage() {
  return (
    <>
      <StaffTopBar title="Log site visit" desktopTitle />
      <StaffBody>
        <LogVisitForm options={getVisitOptions("staff")} />
      </StaffBody>
    </>
  );
}
