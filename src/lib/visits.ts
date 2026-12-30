import "server-only";

import { format, parseISO } from "date-fns";
import { connection } from "next/server";

import { getProjectLeads, getSavedProjects, needsDatabaseUpdate } from "@/lib/projects";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { indiaDay } from "@/lib/today";
import type { SavedVisit, VisitOptions } from "@/lib/visit-options";
import { photoLinks } from "@/lib/visit-photos";
import type { Workspace } from "@/lib/workspace";

type Row = {
  id: string;
  project: SavedVisit["project"];
  visited_by: string | null;
  visited_on: string;
  stage: string;
  observations: string;
  issues: string | null;
  complete: number | null;
  next_visit_on: string | null;
  photos: string[];
};

const day = (iso: string) => format(parseISO(iso), "dd MMM yyyy");

/**
 * Every visit, latest first, or a message when they can't be loaded. Without
 * `photos`, they come without links, for lists that don't show them.
 */
export async function getVisits({ photos = true } = {}): Promise<
  { visits: SavedVisit[]; thisMonth: number } | { error: string }
> {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const role = auth?.claims.app_metadata?.role;
  if (role !== "admin" && role !== "staff") {
    return { error: "Your session has ended. Sign in again." };
  }

  const [{ data, error }, people] = await Promise.all([
    supabase
      .from("site_visits")
      .select(
        "id, visited_by, visited_on, stage, observations, issues, complete, next_visit_on, photos, project:projects(id, name)",
      )
      .order("visited_on", { ascending: false })
      .order("created_at", { ascending: false })
      .overrideTypes<Row[], { merge: false }>(),
    // Row Level Security shows staff only their own profile, so names (nothing
    // else) are read with the secret key now that the caller is known.
    createAdminClient().from("profiles").select("id, full_name"),
  ]);
  if (error) {
    console.error("getVisits failed", error.code, error.message);
    return {
      error: needsDatabaseUpdate(error)
        ? "The database isn't set up for site visits yet: run supabase/site-visits.sql in Supabase, then refresh."
        : "Could not load site visits. Refresh the page to try again.",
    };
  }
  if (people.error) {
    console.error("getVisits: could not read names", people.error.code, people.error.message);
  }

  const links = await photoLinks(photos ? data.flatMap((v) => v.photos) : []);
  const month = indiaDay(new Date()).slice(0, 7);
  return {
    thisMonth: data.filter((v) => v.visited_on.startsWith(month)).length,
    visits: data.map((v) => ({
      id: v.id,
      project: v.project,
      who: v.visited_by
        ? {
            id: v.visited_by,
            name: people.data?.find((p) => p.id === v.visited_by)?.full_name ?? "Unknown",
          }
        : null,
      date: day(v.visited_on),
      stage: v.stage,
      observations: v.observations,
      issues: v.issues,
      complete: v.complete,
      next: v.next_visit_on && day(v.next_visit_on),
      photos: v.photos.map((path) => ({ path, url: links.get(path) ?? null })),
    })),
  };
}

/** The admin's own name and id, for visits they make themselves. */
async function getMe() {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", auth.claims.sub)
    .maybeSingle();
  return data && { id: data.id as string, name: `${data.full_name} (me)` };
}

/** Choices for the visit form. */
export async function getVisitOptions(ws: Workspace): Promise<VisitOptions> {
  const admin = ws === "admin";
  const [projects, staff, me] = await Promise.all([
    getSavedProjects(),
    // Staff always log their own visits.
    admin ? getProjectLeads() : [],
    admin ? getMe() : null,
  ]);
  return {
    projects: "error" in projects ? null : projects.map(({ id, name }) => ({ id, name })),
    people: staff && [...staff.map(({ id, name }) => ({ id, name })), ...(me ? [me] : [])],
  };
}
