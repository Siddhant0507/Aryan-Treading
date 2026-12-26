import type { StaffId } from "@/lib/data/staff";

/** Allotted work (6.2), grouped by staff member on the Allot work tab. */

export type WorkStatus = "Pending" | "In progress" | "Done";
export type Priority = "High" | "Medium" | "Low";

export type WorkItem = {
  id: string;
  who: StaffId;
  title: string;
  priority: Priority;
  projectId: string;
  /** "Hinjewadi IT Park · Drawing · Show setback lines from TP letter". */
  detail: string;
  deadline: string;
  /** "Due tomorrow", "6 days overdue", "Done". */
  when: string;
  whenTone: "warn" | "danger" | "success" | "muted";
  status: WorkStatus;
};

export const work: WorkItem[] = [
  { id: "a1", who: "rk", title: "Revise plinth layout drawing", priority: "High", projectId: "hinjewadi-it-park", detail: "Hinjewadi IT Park · Drawing · Show setback lines from TP letter", deadline: "27 Dec", when: "Due tomorrow", whenTone: "warn", status: "In progress" },
  { id: "a2", who: "rk", title: "Area statement for BPA", priority: "Medium", projectId: "patil-bungalow", detail: "Patil Bungalow · BPA", deadline: "30 Dec", when: "4 days left", whenTone: "muted", status: "Pending" },
  { id: "a3", who: "rk", title: "As-built drawings set", priority: "Low", projectId: "chakan-warehouse", detail: "Chakan Warehouse · OC", deadline: "10 Dec", when: "Done", whenTone: "success", status: "Done" },
  { id: "a4", who: "ap", title: "Submit Water NOC application", priority: "High", projectId: "sharma-residence", detail: "Sharma Residence · Water NOC · Carry tax receipt original", deadline: "26 Dec", when: "Due today", whenTone: "warn", status: "In progress" },
  { id: "a5", who: "ap", title: "Follow up DP opinion at TP office", priority: "High", projectId: "talegaon-row-houses", detail: "Talegaon Row Houses · DP opinion · Meet Assistant Town Planner", deadline: "20 Dec", when: "6 days overdue", whenTone: "danger", status: "Pending" },
  { id: "a6", who: "ap", title: "Pay premium FSI challan", priority: "Medium", projectId: "hinjewadi-it-park", detail: "Hinjewadi IT Park · Fees", deadline: "22 Dec", when: "4 days overdue", whenTone: "danger", status: "Pending" },
  { id: "a7", who: "pj", title: "Structural stability certificate", priority: "Medium", projectId: "patil-bungalow", detail: "Patil Bungalow · BPA", deadline: "29 Dec", when: "3 days left", whenTone: "muted", status: "Pending" },
];

export const workStatuses: WorkStatus[] = ["Pending", "In progress", "Done"];

export const priorityTone = { High: "danger", Medium: "warn", Low: "locked" } as const;

/** The WhatsApp reminder text for a staff member's overdue work. */
export function reminderText(firstName: string, items: WorkItem[]) {
  const overdue = items.filter((w) => w.whenTone === "danger");
  const list = (overdue.length ? overdue : items.filter((w) => w.status !== "Done"))
    .map((w, i) => `${i + 1}. ${w.title} · ${w.detail.split(" · ")[0]} · ${w.when}`)
    .join("\n");
  const lead = overdue.length ? "these works are overdue." : "these works are due soon.";
  return `Hi ${firstName},\n\nReminder from Laxmi Associates: ${lead}\n\n${list}\n\nPlease update your progress in the app today.\n– Naru`;
}
