"use server";

import { randomUUID } from "node:crypto";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/auth-rules";
import { getProjectLeads, needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { indiaDay } from "@/lib/today";
import { maxVisitPhotos, visitStages } from "@/lib/visit-options";
import { photoUploadLink, removePhotos } from "@/lib/visit-photos";

const signedOut = { error: "Your session has ended. Sign in again." };
const gone = { error: "This visit was deleted or belongs to someone else. Refresh the page." };
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The signed-in person's client, or null. Row Level Security checks the role again. */
async function session() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const role = data.user?.app_metadata.role;
  if (!data.user || (role !== "admin" && role !== "staff")) return null;
  return { supabase, userId: data.user.id, admin: role === "admin" };
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

function failed(action: string, error: { code: string; message: string }, message: string) {
  console.error(`${action} failed`, error.code, error.message);
  if (error.code === "23503") {
    return { error: "That project or person no longer exists. Refresh the page." };
  }
  return {
    error: needsDatabaseUpdate(error)
      ? "The database needs an update first: run supabase/site-visits.sql in Supabase."
      : message,
  };
}

/** A place to upload one photo. Each person's photos go in their own folder. */
export async function startPhotoUpload(): Promise<{ path: string; url: string } | { error: string }> {
  const me = await session();
  if (!me) return signedOut;
  const path = `${me.userId}/${randomUUID()}.jpg`;
  const url = await photoUploadLink(path);
  if (!url) {
    return { error: "Photos can't be uploaded. Check that supabase/site-visits.sql has been run." };
  }
  return { path, url };
}

/** The photos to keep: ones the visit already has, or ones this person just uploaded. */
function readPhotos(form: FormData, userId: string, current: string[]) {
  const invalid = { error: "The photos could not be read. Refresh the page and try again." };
  if (field(form, "photos_busy")) return { error: "Wait for the photos to finish uploading." };
  let list: unknown;
  try {
    list = JSON.parse(field(form, "photos") || "[]");
  } catch {
    return invalid;
  }
  if (!Array.isArray(list)) return invalid;
  const photos = [...new Set(list.map(String))];
  if (photos.length > maxVisitPhotos) return { error: `Add up to ${maxVisitPhotos} photos.` };
  const mine = (p: string) =>
    p.startsWith(`${userId}/`) && /^[0-9a-f-]{36}\.jpg$/.test(p.slice(userId.length + 1));
  if (!photos.every((p) => current.includes(p) || mine(p))) return invalid;
  return { photos };
}

/** Checks the visit form, apart from its photos and person, and turns it into a row. */
function readVisit(form: FormData) {
  const project_id = field(form, "project_id");
  const visited_on = field(form, "visited_on");
  const stage = field(form, "stage");
  const observations = field(form, "observations");
  const issues = field(form, "issues");
  const complete = field(form, "complete").replace("%", "").trim();
  const next_visit_on = field(form, "next_visit_on");

  if (!uuid.test(project_id)) return { error: "Choose a project." };
  if (!isDay(visited_on)) return { error: "Choose the visit date." };
  if (visited_on > indiaDay(new Date())) return { error: "The visit date can't be in the future." };
  if (!visitStages.some((s) => s === stage)) return { error: "Choose a stage." };
  if (!observations) return { error: "Write what was checked at the site." };
  if (observations.length > 4000 || issues.length > 4000) {
    return { error: "Keep the observations and issues under 4,000 characters each." };
  }
  if (complete && !(/^\d{1,3}$/.test(complete) && Number(complete) <= 100)) {
    return { error: "Enter construction complete as a number from 0 to 100." };
  }
  if (next_visit_on && !isDay(next_visit_on)) return { error: "Choose a valid next visit date." };
  if (next_visit_on && next_visit_on < visited_on) {
    return { error: "The next visit can't be before this one." };
  }
  return {
    row: {
      project_id,
      visited_on,
      stage,
      observations,
      issues: issues || null,
      complete: complete ? Number(complete) : null,
      next_visit_on: next_visit_on || null,
    },
  };
}

/** Who made the visit: staff log their own; the admin picks active staff or themselves. */
async function readVisitor(
  form: FormData,
  me: { userId: string; admin: boolean },
  current: string | null = null,
) {
  if (!me.admin) return { visited_by: me.userId };
  const id = field(form, "visited_by");
  if (!id) return { error: "Choose who visited the site." };
  if (id === current || id === me.userId) return { visited_by: id };
  const staff = await getProjectLeads();
  if (!staff) return { error: "Could not check the staff member. Please try again." };
  if (!staff.some((s) => s.id === id)) {
    return { error: "That staff member is no longer available. Choose another." };
  }
  return { visited_by: id };
}

export async function createVisit(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const visit = readVisit(form);
  if ("error" in visit) return { error: visit.error! };
  const visitor = await readVisitor(form, me);
  if ("error" in visitor) return { error: visitor.error! };
  const photos = readPhotos(form, me.userId, []);
  if ("error" in photos) return { error: photos.error! };

  const { error } = await me.supabase
    .from("site_visits")
    .insert({ ...visit.row, ...visitor, ...photos, created_by: me.userId });
  if (error) return failed("createVisit", error, "Could not save the visit. Please try again.");

  refresh();
  return { success: "The site visit has been saved." };
}

/** Saves the Edit site visit form. Staff can change only their own visits. */
export async function updateVisit(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const id = field(form, "visit_id");
  if (!uuid.test(id)) return gone;
  const visit = readVisit(form);
  if ("error" in visit) return { error: visit.error! };

  const message = "Could not save the visit. Please try again.";
  const { data: current, error: readError } = await me.supabase
    .from("site_visits")
    .select("visited_by, photos")
    .eq("id", id)
    .maybeSingle<{ visited_by: string | null; photos: string[] }>();
  if (readError) return failed("updateVisit", readError, message);
  if (!current || (!me.admin && current.visited_by !== me.userId)) return gone;

  const visitor = await readVisitor(form, me, current.visited_by);
  if ("error" in visitor) return { error: visitor.error! };
  const photos = readPhotos(form, me.userId, current.photos);
  if ("error" in photos) return { error: photos.error! };

  const { data, error } = await me.supabase
    .from("site_visits")
    .update({ ...visit.row, ...visitor, ...photos })
    .eq("id", id)
    .select("id");
  if (error) return failed("updateVisit", error, message);
  if (data.length === 0) return gone;

  // Staff may only delete files from their own folder.
  await removePhotos(
    current.photos.filter(
      (p) => !photos.photos.includes(p) && (me.admin || p.startsWith(`${me.userId}/`)),
    ),
  );
  refresh();
  return { success: "The changes to the visit have been saved." };
}

/** Deletes a visit and its photos. Admin only. */
export async function deleteVisit(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  if (!me.admin) return { error: "Only the admin can delete site visits." };
  const id = field(form, "visit_id");
  if (!uuid.test(id)) return gone;

  const { data, error } = await me.supabase
    .from("site_visits")
    .delete()
    .eq("id", id)
    .select("photos")
    .overrideTypes<{ photos: string[] }[], { merge: false }>();
  if (error) return failed("deleteVisit", error, "Could not delete the visit. Please try again.");
  if (data.length === 0) return gone;

  await removePhotos(data[0].photos);
  refresh();
  return { success: "The site visit has been deleted." };
}
