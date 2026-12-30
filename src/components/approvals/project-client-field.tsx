"use client";

import Link from "next/link";
import { createContext, Suspense, use, type ReactNode } from "react";

import { Avatar } from "@/components/kit/badges";
import { Dropdown } from "@/components/kit/dropdown";
import { Field } from "@/components/kit/form";
import type { ClientOption } from "@/lib/clients";
import { initials } from "@/lib/initials";

type Clients = Promise<ClientOption[] | null>;

const ProjectClientsContext = createContext<Clients | null>(null);

/** Set by the admin layout. The promise isn't awaited, so the page doesn't wait for it. */
export function ProjectClientsProvider({
  clients,
  children,
}: {
  clients: Clients;
  children: ReactNode;
}) {
  return <ProjectClientsContext value={clients}>{children}</ProjectClientsContext>;
}

type Props = { id: string; current?: string | null };

function ClientDropdown({ id, current }: Props) {
  const promise = use(ProjectClientsContext);
  if (!promise) throw new Error("ProjectClientField needs a ProjectClientsProvider above it");
  const clients = use(promise);
  if (!clients) return <Dropdown id={id} options={[]} placeholder="Could not load clients" disabled />;
  if (clients.length === 0) {
    return <Dropdown id={id} options={[]} placeholder="No clients added yet" disabled />;
  }
  return (
    <Dropdown
      id={id}
      name="client_id"
      placeholder="Choose a client"
      defaultValue={current ?? undefined}
      options={clients.map((c) => ({
        value: c.id,
        label: c.name,
        detail: c.phone ?? c.email ?? "No phone added",
        icon: <Avatar initials={initials(c.name)} tone="info" size={28} />,
      }))}
    />
  );
}

/** The project's client, picked from the Clients page's list. */
export function ProjectClientField({ id, current }: Props) {
  return (
    <Field
      id={id}
      label="Client"
      className="sm:col-span-2"
      hint={
        <>
          Not in the list? Add them on the{" "}
          <Link href="/admin/clients" className="font-semibold underline">
            Clients page
          </Link>{" "}
          first.
        </>
      }
    >
      <Suspense fallback={<Dropdown id={id} options={[]} placeholder="Loading clients…" disabled />}>
        <ClientDropdown id={id} current={current} />
      </Suspense>
    </Field>
  );
}
