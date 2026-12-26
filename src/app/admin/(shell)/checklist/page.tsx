import type { Metadata } from "next";

import { ChecklistScreen } from "@/components/screens/checklist-screen";

export const metadata: Metadata = { title: "Document checklist" };

export default function ChecklistPage({ searchParams }: PageProps<"/admin/checklist">) {
  return <ChecklistScreen searchParams={searchParams} />;
}
