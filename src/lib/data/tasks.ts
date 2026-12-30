import type { AuthorityId } from "@/lib/data/authorities";
import type { Priority } from "@/lib/data/work";
import type { ProjectLead } from "@/lib/project-options";

/** The shared task board (6.5 admin, 9.3 staff). Used by the screens and the server actions. */

export const boardColumns = ["To do", "In progress", "Done"] as const;
export type BoardColumn = (typeof boardColumns)[number];

/** How each column is stored in the tasks table. */
export const columnStatus = {
  "To do": "todo",
  "In progress": "in_progress",
  Done: "done",
} as const satisfies Record<BoardColumn, string>;

export const priorities = ["High", "Medium", "Low"] as const satisfies readonly Priority[];

export const maxChecklistItems = 50;

/** Value of "No stage or NOC" in the dropdown. */
export const noTopic = "none";

/** A project as the board needs it. */
export type BoardProject = {
  id: string;
  name: string;
  authority: AuthorityId;
  /** Stages and NOCs a task can belong to. */
  topics: string[];
};

export type ChecklistItem = { name: string; done: boolean };

export type TaskComment = {
  id: string;
  /** Name of the person who wrote it. */
  by: string;
  /** "Today 11:20" or "22 Dec 2026, 18:05" */
  when: string;
  text: string;
};

export type BoardTask = {
  id: string;
  title: string;
  project: Pick<BoardProject, "id" | "name" | "authority">;
  /** Stage or NOC it belongs to: "Water NOC". */
  topic: string | null;
  /** Staff member it is allotted to; null once their account is gone. */
  who: { id: string; name: string } | null;
  priority: Priority;
  column: BoardColumn;
  /** "31 Mar 2027" */
  deadline: string;
  /** "Due today", "6 days overdue". Not shown once the card is in Done. */
  when: string;
  whenTone: "danger" | "warn" | "muted";
  overdue: boolean;
  /** Days until the deadline; below 0 once it has passed. */
  daysLeft: number;
  /** Day it was finished, for cards in Done. */
  doneOn?: string;
  allotted: string;
  allottedBy: string;
  updated: string;
  notes: string;
  checklist: ChecklistItem[];
  /** Newest first. Null until supabase/task-comments.sql has been run. */
  comments: TaskComment[] | null;
};

/** What the board shows and offers in its forms. Staff and projects are null when they can't be loaded. */
export type BoardOptions = {
  tasks: BoardTask[] | { error: string };
  staff: ProjectLead[] | null;
  projects: BoardProject[] | null;
};

/** How a deadline `days` from today reads on a card. */
export function dueIn(
  daysLeft: number,
): Pick<BoardTask, "when" | "whenTone" | "overdue" | "daysLeft"> {
  const at = (when: string, whenTone: BoardTask["whenTone"]) => ({
    when,
    whenTone,
    overdue: daysLeft < 0,
    daysLeft,
  });
  if (daysLeft < 0) return at(`${-daysLeft} ${daysLeft === -1 ? "day" : "days"} overdue`, "danger");
  if (daysLeft === 0) return at("Due today", "danger");
  if (daysLeft === 1) return at("Due tomorrow", "warn");
  return at(`${daysLeft} days left`, daysLeft <= 3 ? "warn" : "muted");
}

/** The date line on a card: its deadline, or when it was finished. */
export function taskDue(t: BoardTask) {
  if (t.column !== "Done") return { text: t.when, tone: t.whenTone };
  return { text: t.doneOn ? `Done ${t.doneOn}` : "Done", tone: "success" as const };
}

export const isOverdue = (t: BoardTask) => t.column !== "Done" && t.overdue;
