"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/auth-rules";
import { authorities } from "@/lib/data/authorities";
import {
  buildingUses,
  maxStages,
  nocNames,
  noLead,
  projectStatuses,
  stageStatuses,
  standardStages,
  type ProjectStage,
} from "@/lib/project-options";
import { getProjectLeads, needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { removePhotos } from "@/lib/visit-photos";

const notAdmin = { error: "Only the admin can change projects. Sign in again." };
const gone = { error: "This project no longer exists. Refresh the page." };
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The signed-in admin's client, or null. Row Level Security checks the role again. */
async function adminSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user?.app_metadata.role !== "admin") return null;
  return { supabase, userId: data.user.id };
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

const tooLong = (form: FormData, max: number) =>
  [...form].some(([name, v]) => name !== "stages" && typeof v === "string" && v.length > max);

function failed(
  action: string,
  error: { code: string; message: string },
  message: string,
  file = "project-stages.sql",
) {
  console.error(`${action} failed`, error.code, error.message);
  return {
    error: needsDatabaseUpdate(error)
      ? `The database needs an update first: run supabase/${file} in Supabase.`
      : message,
  };
}

/** Checks the Approval stages section: the three standard stages, then any custom ones. */
function readStages(form: FormData): { stages: ProjectStage[] } | { error: string } {
  const invalid = { error: "The approval stages could not be read. Refresh the page and try again." };
  let list: unknown;
  try {
    list = JSON.parse(field(form, "stages"));
  } catch {
    return invalid;
  }
  if (!Array.isArray(list) || list.length > maxStages) return invalid;

  const stages: ProjectStage[] = [];
  for (const [i, item] of list.entries()) {
    const { key, name, status, date } = (item ?? {}) as Record<string, unknown>;
    const standard = standardStages[i];
    if (standard ? key !== standard.key : !/^custom-[a-z0-9]{1,20}$/.test(String(key))) return invalid;
    const known = stageStatuses.find((s) => s.value === status);
    if (!known || !(date === null || (typeof date === "string" && isDay(date)))) return invalid;
    const title = standard?.name ?? String(name ?? "").trim();
    if (!title) return { error: "Name each custom stage, or remove it." };
    if (title.length > 60) return { error: "Keep stage names under 60 characters." };
    if (stages.some((s) => s.key === key || s.name.toLowerCase() === title.toLowerCase())) {
      return { error: `There are two stages called ${title}. Give each its own name.` };
    }
    stages.push({ key: String(key), name: title, status: known.value, date });
  }
  if (stages.length < standardStages.length) return invalid;
  if (stages.every((s) => s.status === "not_needed")) {
    return { error: "Keep at least one approval stage." };
  }
  return { stages };
}

/** Checks the fields New project and Edit project share, and turns them into a row. */
function readProject(form: FormData) {
  const name = field(form, "name");
  const authority = field(form, "authority");
  const building_use = field(form, "building_use");
  const plot = field(form, "plot_area").replaceAll(",", "");
  const date = field(form, "expected_completion");

  if (!name) return { error: "Enter the project name." };
  if (tooLong(form, 200)) return { error: "Keep each field under 200 characters." };
  if (!authorities.some((a) => a.id === authority)) return { error: "Choose an authority." };
  if (!buildingUses.some((u) => u === building_use)) return { error: "Choose a building use." };
  if (plot && !(/^\d+(\.\d+)?$/.test(plot) && Number(plot) > 0)) {
    return { error: "Enter the plot area as a number, e.g. 500." };
  }
  if (date && !isDay(date)) return { error: "Enter a valid completion date." };

  const stages = readStages(form);
  if ("error" in stages) return stages;
  const picked = form.getAll("nocs");

  return {
    row: {
      name,
      authority,
      location: field(form, "location") || null,
      survey_no: field(form, "survey_no") || null,
      ward: field(form, "ward") || null,
      plot_area_sqm: plot ? Number(plot) : null,
      expected_completion: date || null,
      building_use,
      stages: stages.stages,
      nocs: nocNames.filter((n) => picked.includes(n)),
    },
  };
}

/** The chosen client, with the details a project keeps a copy of. */
async function readClient(
  supabase: Awaited<ReturnType<typeof createClient>>,
  form: FormData,
) {
  const id = field(form, "client_id");
  if (!uuid.test(id)) return { error: "Choose a client. You can add one on the Clients page." };
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, phone, email")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    return failed("readClient", error, "Could not check the client. Please try again.", "clients.sql");
  }
  if (!data) return { error: "That client no longer exists. Choose another." };
  return {
    row: {
      client_id: data.id,
      client_name: data.name,
      client_phone: data.phone,
      client_email: data.email,
    },
  };
}

/** The chosen lead's id. A project may keep a lead who is no longer active. */
async function readLead(form: FormData, currentLead: string | null = null) {
  const id = field(form, "lead_id");
  if (!id || id === noLead) return { lead_id: null };
  if (id === currentLead) return { lead_id: id };
  const leads = await getProjectLeads();
  if (!leads) return { error: "Could not check the project lead. Please try again." };
  if (!leads.some((l) => l.id === id)) {
    return { error: "That project lead is no longer available. Choose another." };
  }
  return { lead_id: id };
}

/** Saves a new project. */
export async function createProject(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;

  const project = readProject(form);
  if ("error" in project) return { error: project.error! };
  const client = await readClient(session.supabase, form);
  if ("error" in client) return { error: client.error! };
  const lead = await readLead(form);
  if ("error" in lead) return { error: lead.error! };

  const { error } = await session.supabase
    .from("projects")
    .insert({ ...project.row, ...client.row, lead_id: lead.lead_id, created_by: session.userId });
  if (error) return failed("createProject", error, "Could not save the project. Please try again.");

  refresh();
  return {
    success: `${project.row.name} has been created. You can find it on the Projects page.`,
  };
}

/** Saves the Edit project form. */
export async function updateProject(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const id = field(form, "project_id");
  if (!uuid.test(id)) return gone;

  const project = readProject(form);
  if ("error" in project) return { error: project.error! };
  const status = field(form, "status");
  if (!projectStatuses.some((s) => s.value === status)) return { error: "Choose a project status." };

  const { data: current, error: readError } = await session.supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (readError) {
    return failed("updateProject", readError, "Could not save the changes. Please try again.");
  }
  if (!current) return gone;
  // Left alone when it is the same client, or when the list could not be loaded.
  const clientId = field(form, "client_id");
  const client =
    clientId && clientId !== current.client_id
      ? await readClient(session.supabase, form)
      : { row: {} };
  if ("error" in client) return { error: client.error! };
  // The lead is only sent when the staff list could be loaded.
  const lead = form.has("lead_id")
    ? await readLead(form, current.lead_id)
    : { lead_id: current.lead_id };
  if ("error" in lead) return { error: lead.error! };

  const { data, error } = await session.supabase
    .from("projects")
    .update({
      ...project.row,
      ...client.row,
      lead_id: lead.lead_id,
      status,
      floors: field(form, "floors") || null,
    })
    .eq("id", id)
    .select("id");
  if (error) {
    const file = "client_id" in client.row ? "clients.sql" : undefined;
    return failed("updateProject", error, "Could not save the changes. Please try again.", file);
  }
  if (data.length === 0) return gone;

  refresh();
  return { success: `The changes to ${project.row.name} have been saved.` };
}

/** Deletes a project once its name has been typed to confirm. The popup then leaves the page. */
export async function deleteProject(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const id = field(form, "project_id");
  if (!uuid.test(id)) return gone;

  const { data: project, error: readError } = await session.supabase
    .from("projects")
    .select("name")
    .eq("id", id)
    .maybeSingle();
  if (readError) {
    return failed("deleteProject", readError, "Could not delete the project. Please try again.");
  }
  if (!project) return gone;
  if (field(form, "confirm_name").toLowerCase() !== project.name.trim().toLowerCase()) {
    return { error: "The name doesn't match. Type the project name exactly as shown." };
  }

  // The database deletes the visits with the project, but not their photo files.
  // No visits table yet means no photos.
  const { data: visits } = await session.supabase
    .from("site_visits")
    .select("photos")
    .eq("project_id", id)
    .overrideTypes<{ photos: string[] }[], { merge: false }>();

  const { data, error } = await session.supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return failed("deleteProject", error, "Could not delete the project. Please try again.");
  if (data.length === 0) return gone;
  await removePhotos(visits?.flatMap((v) => v.photos) ?? []);
  return { success: `${project.name} has been deleted.` };
}

/** Saves the Update stage form: start or approve the stage, pause, resume or add a note. */
export async function updateProjectStage(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const id = field(form, "project_id");
  if (!uuid.test(id)) return gone;

  // Empty when every stage is approved.
  const stageKey = field(form, "stage_key") || null;
  const kind = field(form, "kind");
  const happenedOn = field(form, "happened_on");
  const note = field(form, "note");
  if (!["note", "started", "approved", "hold", "resume"].includes(kind)) {
    return { error: "Choose what happened." };
  }
  if (!isDay(happenedOn)) return { error: "Choose the date." };
  if (kind === "note" && !note) return { error: "Write a note about the progress." };
  if (field(form, "reference").length > 200) return { error: "The reference is too long." };
  if (note.length > 2000) return { error: "Keep the note under 2,000 characters." };

  const { error } = await session.supabase.rpc("record_project_update", {
    p_project_id: id,
    p_stage_key: stageKey,
    p_kind: kind,
    p_happened_on: happenedOn,
    p_reference: field(form, "reference") || null,
    p_note: note || null,
  });
  if (error) {
    if (error.code === "P0002") return gone;
    if (error.code === "P0001") {
      return { error: "This project has already moved to another stage. Refresh the page." };
    }
    return failed("updateProjectStage", error, "Could not save the update. Please try again.");
  }

  refresh();
  const messages: Record<string, string> = {
    note: "The note has been saved.",
    started: "The stage is now in progress.",
    approved: "The stage is approved. The approval track has been updated.",
    hold: "The project is on hold.",
    resume: "The project is active again.",
  };
  return { success: messages[kind] };
}
