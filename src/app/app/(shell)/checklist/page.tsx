import type { Metadata } from "next";

import { ChecklistScreen } from "@/components/screens/checklist-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Document checklist" };

/** 13.6 Staff document checklist: no deleting documents. */
export default function StaffChecklistPage({ searchParams }: PageProps<"/app/checklist">) {
  return (
    <>
      <StaffTopBar title="Document checklist" />
      <ChecklistScreen searchParams={searchParams} />
    </>
  );
}
