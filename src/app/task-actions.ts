"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/auth-rules";
import {
  columnStatus,
  maxChecklistItems,
  noTopic,
  priorities,
  type BoardColumn,
  type ChecklistItem,
} from "@/lib/data/tasks";
import { getProjectLeads, needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

const signedOut = { error: "Your session has ended. Sign in again." };
const gone = { error: "This task was deleted or is allotted to someone else. Refresh the page." };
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

const statusOf = (column: string) =>
  Object.hasOwn(columnStatus, column) ? columnStatus[column as BoardColumn] : null;

function failed(
  action: string,
  error: { code: string; message: string },
  message: string,
  file = "tasks.sql",
) {
  console.error(`${action} failed`, error.code, error.message);
  if (error.code === "23503") {
    return { error: "That project or staff member no longer exists. Refresh the page." };
  }
  return {
    error: needsDatabaseUpdate(error)
      ? `The database needs an update first: run supabase/${file} in Supabase.`
      : message,
  };
}

/** Checks the checklist rows; rows without a name are dropped. */
function readChecklist(form: FormData): { items: ChecklistItem[] } | { error: string } {
  const invalid = { error: "The checklist could not be read. Refresh the page and try again." };
  let list: unknown;
  try {
    list = JSON.parse(field(form, "checklist") || "[]");
  } catch {
    return invalid;
  }
  if (!Array.isArray(list)) return invalid;
  const items = list
    .map((item) => {
      const { name, done } = (item ?? {}) as Record<string, unknown>;
      return { name: String(name ?? "").trim(), done: done === true };
    })
    .filter((item) => item.name);
  if (items.length > maxChecklistItems) {
    return { error: `Keep the checklist to ${maxChecklistItems} items.` };
  }
  if (items.some((item) => item.name.length > 200)) {
    return { error: "Keep each checklist item under 200 characters." };
  }
  return { items };
}

/** Checks the fields that adding and editing a task share, and turns them into a row. */
function readTask(form: FormData) {
  const title = field(form, "title");
  const priority = field(form, "priority");
  const status = statusOf(field(form, "column"));
  const deadline = field(form, "deadline");
  const notes = field(form, "notes");

  if (!title) return { error: "Enter the task." };
  if (title.length > 200) return { error: "Keep the task under 200 characters." };
  if (!status) return { error: "Choose a column." };
  if (!priorities.some((p) => p === priority)) return { error: "Choose a priority." };
  if (!isDay(deadline)) return { error: "Choose the deadline." };
  if (notes.length > 2000) return { error: "Keep the task description under 2,000 characters." };
  const checklist = readChecklist(form);
  if ("error" in checklist) return checklist;

  return { row: { title, priority, status, deadline, notes: notes || null, checklist: checklist.items } };
}

function readProject(form: FormData) {
  const project_id = field(form, "project_id");
  const topic = field(form, "topic");
  if (!uuid.test(project_id)) return { error: "Choose a project." };
  if (topic.length > 200) return { error: "Choose a stage or NOC from the list." };
  return { project_id, topic: topic && topic !== noTopic ? topic : null };
}

/** The staff member the admin picked. A task may stay with someone who is no longer active. */
async function readAssignee(form: FormData, current: string | null = null) {
  const id = field(form, "assigned_to");
  if (id && id === current) return { assigned_to: id };
  if (!id) return { error: "Choose who the task is allotted to." };
  const staff = await getProjectLeads();
  if (!staff) return { error: "Could not check the staff member. Please try again." };
  if (!staff.some((s) => s.id === id)) {
    return { error: "That staff member is no longer available. Choose another." };
  }
  return { assigned_to: id };
}

/** Adds a task: the admin allots it to someone, staff add it for themselves. */
export async function createTask(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;

  const task = readTask(form);
  if ("error" in task) return { error: task.error! };
  const project = readProject(form);
  if ("error" in project) return { error: project.error! };
  const assignee = me.admin ? await readAssignee(form) : { assigned_to: me.userId };
  if ("error" in assignee) return { error: assignee.error! };

  const { error } = await me.supabase
    .from("tasks")
    .insert({ ...task.row, ...project, ...assignee, created_by: me.userId });
  if (error) return failed("createTask", error, "Could not add the task. Please try again.");

  refresh();
  return { success: `${task.row.title} is on the board.` };
}

/** Saves the task popup. Staff can save only their own tasks, and can't change project or person. */
export async function updateTask(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const id = field(form, "task_id");
  if (!uuid.test(id)) return gone;

  const task = readTask(form);
  if ("error" in task) return { error: task.error! };

  let adminFields = {};
  if (me.admin) {
    const project = readProject(form);
    if ("error" in project) return { error: project.error! };
    const { data: current, error } = await me.supabase
      .from("tasks")
      .select("assigned_to")
      .eq("id", id)
      .maybeSingle();
    if (error) return failed("updateTask", error, "Could not save the task. Please try again.");
    if (!current) return gone;
    const assignee = await readAssignee(form, current.assigned_to);
    if ("error" in assignee) return { error: assignee.error! };
    adminFields = { ...project, ...assignee };
  }

  let query = me.supabase.from("tasks").update({ ...task.row, ...adminFields }).eq("id", id);
  if (!me.admin) query = query.eq("assigned_to", me.userId);
  const { data, error } = await query.select("id");
  if (error) return failed("updateTask", error, "Could not save the task. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: "The task has been saved." };
}

/** Changes only the column, for a card dragged on the board. */
export async function moveTask(id: string, column: BoardColumn): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const status = statusOf(String(column));
  if (!uuid.test(String(id)) || !status) return gone;

  let query = me.supabase.from("tasks").update({ status }).eq("id", id);
  if (!me.admin) query = query.eq("assigned_to", me.userId);
  const { data, error } = await query.select("id");
  if (error) return failed("moveTask", error, "Could not move the task. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: "The task has been moved." };
}

/** Adds a comment to a task: the admin on any task, staff on their own. */
export async function addTaskComment(taskId: string, text: string): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  if (!uuid.test(String(taskId))) return gone;
  const body = String(text ?? "").trim();
  if (!body) return { error: "Write a comment first." };
  if (body.length > 2000) return { error: "Keep the comment under 2,000 characters." };

  const { data: task, error: readError } = await me.supabase
    .from("tasks")
    .select("assigned_to")
    .eq("id", taskId)
    .maybeSingle();
  const message = "Could not post the comment. Please try again.";
  if (readError) return failed("addTaskComment", readError, message);
  if (!task || (!me.admin && task.assigned_to !== me.userId)) return gone;

  const { error } = await me.supabase
    .from("task_comments")
    .insert({ task_id: taskId, body, created_by: me.userId });
  if (error) return failed("addTaskComment", error, message, "task-comments.sql");

  refresh();
  return { success: "The comment has been posted." };
}

/** Deletes a task. Admin only. */
export async function deleteTask(id: string): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  if (!me.admin) return { error: "Only the admin can delete tasks." };
  if (!uuid.test(String(id))) return gone;

  const { data, error } = await me.supabase.from("tasks").delete().eq("id", id).select("id");
  if (error) return failed("deleteTask", error, "Could not delete the task. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: "The task has been deleted." };
}
