import type { Metadata } from "next";

import { ClientsScreen } from "@/components/screens/clients-screen";
import { StaffTopBar } from "@/components/staff-app/staff-shell";

export const metadata: Metadata = { title: "Clients" };

/** 13.7 Staff clients: no deleting clients. */
export default function StaffClientsPage() {
  return (
    <>
      <StaffTopBar title="Clients" />
      <ClientsScreen ws="staff" />
    </>
  );
}
