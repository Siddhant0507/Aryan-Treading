import "server-only";

import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { connection } from "next/server";

import {
  columnStatus,
  dueIn,
  type BoardColumn,
  type BoardOptions,
  type BoardTask,
  type ChecklistItem,
} from "@/lib/data/tasks";
import type { AuthorityId } from "@/lib/data/authorities";
import type { Priority } from "@/lib/data/work";
import { getProjectLeads, getSavedProjects, needsDatabaseUpdate } from "@/lib/projects";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDate, indiaDay } from "@/lib/today";
import type { Workspace } from "@/lib/workspace";

type Row = {
  id: string;
  title: string;
  project: { id: string; name: string; authority: AuthorityId };
  topic: string | null;
  assigned_to: string | null;
  priority: Priority;
  status: (typeof columnStatus)[BoardColumn];
  deadline: string;
  notes: string | null;
  checklist: ChecklistItem[];
  done_on: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Missing until task-comments.sql in supabase/ has been run.
  comments?: { id: string; body: string; created_by: string | null; created_at: string }[];
};

const statusColumn = Object.fromEntries(
  Object.entries(columnStatus).map(([column, status]) => [status, column]),
) as Record<Row["status"], BoardColumn>;

const day = (iso: string) => format(parseISO(iso), "dd MMM yyyy");

/** "Today 11:20" or "22 Dec 2026, 18:05", in India time. */
function commentTime(iso: string) {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  const written = formatDate(date, "short");
  return written === formatDate(new Date(), "short") ? `Today ${time}` : `${written}, ${time}`;
}

/** Every task, earliest deadline first, or a message when they can't be loaded. */
async function getTasks(): Promise<BoardTask[] | { error: string }> {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const role = auth?.claims.app_metadata?.role;
  if (role !== "admin" && role !== "staff") {
    return { error: "Your session has ended. Sign in again." };
  }

  const load = (columns: string) =>
    supabase
      .from("tasks")
      .select(columns)
      .order("deadline")
      .order("created_at")
      .overrideTypes<Row[], { merge: false }>();
  const columns = "*, project:projects(id, name, authority)";

  const [{ data, error }, people] = await Promise.all([
    load(`${columns}, comments:task_comments(id, body, created_by, created_at)`).then((result) =>
      // PGRST200: no comments table yet. The tasks can still be shown.
      result.error?.code === "PGRST200" ? load(columns) : result,
    ),
    // Row Level Security shows staff only their own profile, so names (nothing
    // else) are read with the secret key now that the caller is known.
    createAdminClient().from("profiles").select("id, full_name"),
  ]);
  if (error) {
    console.error("getTasks failed", error.code, error.message);
    return {
      error: needsDatabaseUpdate(error)
        ? "Tasks can't be saved yet: run supabase/tasks.sql in Supabase, then refresh."
        : "Could not load tasks. Refresh the page to try again.",
    };
  }
  if (people.error) {
    console.error("getTasks: could not read names", people.error.code, people.error.message);
  }
  const nameOf = (id: string) => people.data?.find((p) => p.id === id)?.full_name ?? "Unknown";
  const today = parseISO(indiaDay(new Date()));

  return data.map((r) => ({
    id: r.id,
    title: r.title,
    project: r.project,
    topic: r.topic,
    who: r.assigned_to ? { id: r.assigned_to, name: nameOf(r.assigned_to) } : null,
    priority: r.priority,
    column: statusColumn[r.status],
    deadline: day(r.deadline),
    ...dueIn(differenceInCalendarDays(parseISO(r.deadline), today)),
    doneOn: r.done_on ? day(r.done_on).slice(0, 6) : undefined,
    allotted: formatDate(new Date(r.created_at), "short"),
    allottedBy: r.created_by ? nameOf(r.created_by) : "Unknown",
    updated: formatDate(new Date(r.updated_at), "short"),
    notes: r.notes ?? "",
    checklist: r.checklist,
    comments:
      r.comments
        ?.toSorted((a, b) => b.created_at.localeCompare(a.created_at))
        .map((c) => ({
          id: c.id,
          by: c.created_by ? nameOf(c.created_by) : "Unknown",
          when: commentTime(c.created_at),
          text: c.body,
        })) ?? null,
  }));
}

/** The tasks, the projects they can belong to and, for the admin, the staff to allot them to. */
export async function getBoardOptions(ws: Workspace): Promise<BoardOptions> {
  const [tasks, staff, projects] = await Promise.all([
    getTasks(),
    // Only the admin picks a staff member.
    ws === "admin" ? getProjectLeads() : [],
    getSavedProjects(),
  ]);
  return {
    tasks,
    staff,
    projects:
      "error" in projects
        ? null
        : projects.map((p) => ({
            id: p.id,
            name: p.name,
            authority: p.authority,
            topics: [
              ...new Set([
                ...p.stages.filter((s) => s.status !== "not_needed").map((s) => s.name),
                ...p.nocs,
              ]),
            ],
          })),
  };
}
