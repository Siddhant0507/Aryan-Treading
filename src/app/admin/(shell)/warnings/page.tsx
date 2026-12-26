import type { Metadata } from "next";

import { WarningsScreen } from "@/components/screens/warnings-screen";

export const metadata: Metadata = { title: "Timeline warnings" };

export default function Page() {
  return <WarningsScreen ws="admin" />;
}
