import "server-only";

import { format, parseISO } from "date-fns";
import { connection } from "next/server";
import { cache } from "react";

import type { AuthorityId } from "@/lib/data/authorities";
import {
  standardStages,
  type ProjectLead,
  type ProjectStage,
  type ProjectStatus,
  type ProjectUpdateKind,
} from "@/lib/project-options";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/today";

/** A project stored in Supabase. The sample projects are in lib/data/projects.ts. */
export type SavedProject = {
  id: string;
  name: string;
  authority: AuthorityId;
  /** Null until supabase/clients.sql has been run. */
  clientId: string | null;
  client: string;
  clientPhone: string | null;
  clientEmail: string | null;
  location: string | null;
  surveyNo: string | null;
  ward: string | null;
  plotArea: number | null;
  /** "31 Mar 2028" */
  completion: string | null;
  buildingUse: string;
  leadId: string | null;
  lead: string | null;
  status: ProjectStatus;
  /** Stage dates are written like completion. */
  stages: ProjectStage[];
  nocs: string[];
  floors: string | null;
  created: string;
};

/** One entry of a project's stage history. */
export type ProjectUpdate = {
  id: string;
  stageKey: string;
  kind: ProjectUpdateKind;
  date: string;
  reference: string | null;
  note: string | null;
};

/** True when Supabase lacks a table, column, function or permission the app expects. */
export function needsDatabaseUpdate(error: { code: string }) {
  return ["PGRST202", "PGRST204", "PGRST205", "42703", "42P01", "42501"].includes(error.code);
}

/**
 * Every staff account the admin created, or null when they can't be loaded.
 * Row Level Security shows staff only their own profile, so this reads names
 * and designations (nothing else) with the secret key once the caller is known.
 */
const getStaff = cache(async () => {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const role = auth?.claims.app_metadata?.role;
  if (role !== "admin" && role !== "staff") return null;

  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, full_name, designation, is_active")
    .eq("role", "staff")
    .order("full_name");
  if (error) {
    console.error("getStaff: could not read profiles", error.code, error.message);
    return null;
  }
  return data;
});

/** Choices for Project lead: active staff only. */
export async function getProjectLeads(): Promise<ProjectLead[] | null> {
  const staff = await getStaff();
  return (
    staff
      ?.filter((s) => s.is_active !== false)
      .map((s) => ({ id: s.id, name: s.full_name, designation: s.designation ?? "" })) ?? null
  );
}

type Row = {
  id: string;
  name: string;
  authority: AuthorityId;
  client_id?: string | null;
  client_name: string;
  client_phone: string | null;
  client_email: string | null;
  location: string | null;
  survey_no: string | null;
  ward: string | null;
  plot_area_sqm: number | null;
  expected_completion: string | null;
  building_use: string;
  lead_id: string | null;
  // Missing until projects-edit.sql and project-stages.sql in supabase/ have been run.
  status?: ProjectStatus;
  floors?: string | null;
  stages?: ProjectStage[];
  nocs?: string[];
  created_at: string;
};

function formatDay(day: string) {
  return format(parseISO(day), "dd MMM yyyy");
}

const firstStages = standardStages.map(({ key, name }, i): ProjectStage => ({
  key,
  name,
  status: i === 0 ? "in_progress" : "not_started",
  date: null,
}));

function toProject(r: Row, staff: Awaited<ReturnType<typeof getStaff>>): SavedProject {
  return {
    id: r.id,
    name: r.name,
    authority: r.authority,
    clientId: r.client_id ?? null,
    client: r.client_name,
    clientPhone: r.client_phone,
    clientEmail: r.client_email,
    location: r.location,
    surveyNo: r.survey_no,
    ward: r.ward,
    plotArea: r.plot_area_sqm,
    completion: r.expected_completion && formatDay(r.expected_completion),
    buildingUse: r.building_use,
    leadId: r.lead_id,
    lead: staff?.find((s) => s.id === r.lead_id)?.full_name ?? null,
    status: r.status ?? "active",
    stages: (r.stages ?? firstStages).map((s) => ({ ...s, date: s.date && formatDay(s.date) })),
    nocs: r.nocs ?? [],
    floors: r.floors ?? null,
    created: formatDate(new Date(r.created_at), "short"),
  };
}

/** All saved projects, newest first, or a message when they can't be loaded. */
export const getSavedProjects = cache(async (): Promise<SavedProject[] | { error: string }> => {
  await connection();
  const supabase = await createClient();
  const [{ data, error }, staff] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false })
      .overrideTypes<Row[], { merge: false }>(),
    getStaff(),
  ]);
  if (error) {
    console.error("getSavedProjects failed", error.code, error.message);
    return {
      error: needsDatabaseUpdate(error)
        ? "The database isn't set up yet: run supabase/projects.sql in Supabase, then refresh."
        : "Could not load projects. Refresh the page to try again.",
    };
  }
  return data.map((r) => toProject(r, staff));
});

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** One saved project, or null when there is none with this id. */
export async function getSavedProject(id: string): Promise<SavedProject | null> {
  if (!uuid.test(id)) return null;
  await connection();
  const supabase = await createClient();
  const [{ data, error }, staff] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle<Row>(),
    getStaff(),
  ]);
  if (error) throw new Error(`Could not load the project: ${error.message}`);
  return data && toProject(data, staff);
}

/** A project's stage history, oldest first. */
export async function getProjectUpdates(projectId: string): Promise<ProjectUpdate[]> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_updates")
    .select("id, stage_key, kind, happened_on, reference, note")
    .eq("project_id", projectId)
    .order("happened_on")
    .order("created_at");
  // No history table yet means no history; the project itself can still be shown.
  if (error && needsDatabaseUpdate(error)) return [];
  if (error) throw new Error(`Could not load the project history: ${error.message}`);
  return data.map((u) => ({
    id: u.id,
    stageKey: u.stage_key,
    kind: u.kind,
    date: formatDay(u.happened_on),
    reference: u.reference,
    note: u.note,
  }));
}
