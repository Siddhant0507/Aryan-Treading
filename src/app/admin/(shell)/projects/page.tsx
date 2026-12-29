import type { Metadata } from "next";

import { ApprovalsScreen } from "@/components/screens/approvals-screen";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <ApprovalsScreen ws="admin" />;
}
