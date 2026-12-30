import "server-only";

import { connection } from "next/server";

import type { AuthorityId } from "@/lib/data/authorities";
import type { ProjectStage } from "@/lib/project-options";
import { needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

/** A client stored in Supabase, with their projects. Clients have no login. */
export type SavedClient = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  projects: {
    id: string;
    name: string;
    authority: AuthorityId;
    /** Stages the project needs, and how many of them are approved. */
    stages: number;
    approved: number;
  }[];
};

type Row = Omit<SavedClient, "projects"> & {
  projects: { id: string; name: string; authority: AuthorityId; stages: ProjectStage[] }[];
};

/** A client as the project form lists them. */
export type ClientOption = Pick<SavedClient, "id" | "name" | "phone" | "email">;

/** Choices for a project's client, or null when they can't be loaded. */
export async function getClientOptions(): Promise<ClientOption[] | null> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, phone, email")
    .order("name");
  if (error) {
    console.error("getClientOptions failed", error.code, error.message);
    return null;
  }
  return data;
}

/** All clients by name, or a message when they can't be loaded. */
export async function getClients(): Promise<SavedClient[] | { error: string }> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, phone, email, address, notes, projects(id, name, authority, stages)")
    .order("name")
    .overrideTypes<Row[], { merge: false }>();
  if (error) {
    console.error("getClients failed", error.code, error.message);
    return {
      error: needsDatabaseUpdate(error)
        ? "The database isn't set up for clients yet: run supabase/clients.sql in Supabase, then refresh."
        : "Could not load clients. Refresh the page to try again.",
    };
  }
  return data.map((c) => ({
    ...c,
    projects: c.projects.map(({ stages, ...p }) => {
      const needed = stages.filter((s) => s.status !== "not_needed");
      return {
        ...p,
        stages: needed.length,
        approved: needed.filter((s) => s.status === "approved").length,
      };
    }),
  }));
}
