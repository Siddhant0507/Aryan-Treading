import type { Metadata } from "next";

import { ClientsScreen } from "@/components/screens/clients-screen";

export const metadata: Metadata = { title: "Clients" };

export default function Page() {
  return <ClientsScreen ws="admin" />;
}
