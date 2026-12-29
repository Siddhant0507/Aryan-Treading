"use client";

import { createContext, Suspense, use, type ReactNode } from "react";

import { Avatar } from "@/components/kit/badges";
import { Dropdown } from "@/components/kit/dropdown";
import { Field } from "@/components/kit/form";
import { noLead, type ProjectLead } from "@/lib/project-options";

type Leads = Promise<ProjectLead[] | null>;

const ProjectLeadsContext = createContext<Leads | null>(null);

/** Set by the admin layout. The promise isn't awaited, so the page doesn't wait for it. */
export function ProjectLeadsProvider({ leads, children }: { leads: Leads; children: ReactNode }) {
  return <ProjectLeadsContext value={leads}>{children}</ProjectLeadsContext>;
}

const tones = ["info", "purple", "teal", "gold"] as const;

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((w) => [...w][0] ?? "")
    .join("")
    .toUpperCase();
}

type Props = { id: string; current?: { id: string; name: string } };

function LeadDropdown({ id, current }: Props) {
  const promise = use(ProjectLeadsContext);
  if (!promise) throw new Error("ProjectLeadField needs a ProjectLeadsProvider above it");
  const leads = use(promise);
  if (!leads) return <Dropdown id={id} options={[]} placeholder="Could not load staff" disabled />;
  // Keep the current lead in the list even when their login is no longer active.
  const people =
    current && !leads.some((l) => l.id === current.id)
      ? [...leads, { ...current, designation: "No longer active" }]
      : leads;
  if (people.length === 0) {
    return <Dropdown id={id} options={[]} placeholder="No staff added yet" disabled />;
  }
  return (
    <Dropdown
      id={id}
      name="lead_id"
      placeholder="Choose a staff member"
      defaultValue={current?.id}
      options={[
        ...people.map((l, i) => ({
          value: l.id,
          label: l.name,
          detail: l.designation,
          icon: <Avatar initials={initials(l.name)} tone={tones[i % tones.length]} size={28} />,
        })),
        { value: noLead, label: "No lead yet" },
      ]}
    />
  );
}

/** Project lead: the staff accounts the admin has created. */
export function ProjectLeadField({ id, current }: Props) {
  return (
    <Field id={id} label="Project lead">
      <Suspense fallback={<Dropdown id={id} options={[]} placeholder="Loading staff…" disabled />}>
        <LeadDropdown id={id} current={current} />
      </Suspense>
    </Field>
  );
}
