import { me } from "@/lib/data/my-work";
import type { StaffId } from "@/lib/data/staff";
import type { Priority } from "@/lib/data/work";

/** Sample cards on the shared task board (6.5 admin, 9.3 staff). */

export const boardColumns = ["To do", "In progress", "Done"] as const;
export type BoardColumn = (typeof boardColumns)[number];

export type TaskComment = {
  who: StaffId | "admin";
  when: string;
  text: string;
};

export type BoardTask = {
  id: string;
  title: string;
  projectId: string;
  /** Stage and item it belongs to: "Building permission · Water NOC". */
  topic: string;
  who: StaffId;
  priority: Priority;
  column: BoardColumn;
  deadline: string;
  /** "Due today", "6 days overdue". Not shown once the card is in Done. */
  when: string;
  whenTone: "danger" | "warn" | "muted";
  /** Day it was finished, for cards that start in Done. */
  doneOn?: string;
  allotted: string;
  updated: string;
  notes?: string;
  checklist: { name: string; done: boolean }[];
  /** Newest first. */
  comments: TaskComment[];
};

/** Checklist from names, with the first `done` of them ticked. */
const list = (done: number, ...names: string[]) => names.map((name, i) => ({ name, done: i < done }));

export const boardTasks: BoardTask[] = [
  {
    id: "premium-fsi",
    title: "Pay premium FSI challan",
    projectId: "hinjewadi-it-park",
    topic: "Plinth checking · Fees",
    who: "ap",
    priority: "Medium",
    column: "To do",
    deadline: "22 Dec 2026",
    when: "4 days overdue",
    whenTone: "danger",
    allotted: "15 Dec",
    updated: "22 Dec",
    checklist: list(0, "Premium FSI challan", "Payment receipt"),
    comments: [{ who: "admin", when: "22 Dec", text: "Client will transfer the amount this week." }],
  },
  {
    id: "stability-certificate",
    title: "Structural stability certificate",
    projectId: "patil-bungalow",
    topic: "Building permission · BPA",
    who: "pj",
    priority: "High",
    column: "To do",
    deadline: "29 Dec 2026",
    when: "3 days left",
    whenTone: "warn",
    allotted: "19 Dec",
    updated: "23 Dec",
    checklist: list(1, "Structural drawings", "Design calculations", "Signed certificate"),
    comments: [],
  },
  {
    id: "oc-as-built",
    title: "Prepare OC as-built drawings set",
    projectId: "saswad-complex",
    topic: "Occupancy certificate",
    who: "sd",
    priority: "Medium",
    column: "To do",
    deadline: "31 Dec 2026",
    when: "5 days left",
    whenTone: "muted",
    allotted: "18 Dec",
    updated: "24 Dec",
    checklist: list(
      2,
      "Floor plans",
      "Elevations",
      "Sections",
      "Site plan",
      "Parking layout",
      "Area statement",
    ),
    comments: [
      { who: "sd", when: "24 Dec", text: "Floor plans and elevations are ready." },
      { who: "admin", when: "22 Dec", text: "Keep the set ready before the site inspection." },
    ],
  },
  {
    id: "garden-noc",
    title: "Collect Garden NOC letter",
    projectId: "patil-bungalow",
    topic: "Building permission · Garden NOC",
    who: "ap",
    priority: "Low",
    column: "To do",
    deadline: "02 Jan 2027",
    when: "7 days left",
    whenTone: "muted",
    allotted: "22 Dec",
    updated: "22 Dec",
    checklist: list(0, "Garden NOC letter (received)"),
    comments: [],
  },
  {
    id: "water-noc",
    title: "Submit Water NOC application",
    projectId: "sharma-residence",
    topic: "Building permission · Water NOC",
    who: "ap",
    priority: "High",
    column: "In progress",
    deadline: "26 Dec 2026",
    when: "Due today",
    whenTone: "danger",
    allotted: "20 Dec",
    updated: "today 11:20",
    notes:
      "Carry tax receipt original. Get inward number stamped and upload a photo of the receipt.",
    checklist: list(
      3,
      "Water NOC application form",
      "Water demand calculation",
      "Plumbing layout drawing",
      "Property tax paid receipt",
    ),
    comments: [
      { who: "ap", when: "Today 11:20", text: "Form signed by client. Going to the water dept. after lunch." },
      { who: "admin", when: "Yesterday 18:05", text: "Please carry the original tax receipt, they asked for it last time." },
      { who: "ap", when: "24 Dec", text: "Moved to In progress." },
    ],
  },
  {
    id: "dp-opinion",
    title: "Follow up DP opinion at TP office",
    projectId: "talegaon-row-houses",
    topic: "Building permission · DP opinion",
    who: "ap",
    priority: "High",
    column: "In progress",
    deadline: "20 Dec 2026",
    when: "6 days overdue",
    whenTone: "danger",
    allotted: "12 Dec",
    updated: "23 Dec",
    notes: "Meet Assistant Town Planner.",
    checklist: list(1, "DP opinion application", "Survey map", "Zone certificate"),
    comments: [
      { who: "ap", when: "23 Dec", text: "Officer on leave, asked to come again." },
      { who: "ap", when: "16 Dec", text: "Moved to In progress." },
    ],
  },
  {
    id: "plinth-layout",
    title: "Revise plinth layout drawing",
    projectId: "hinjewadi-it-park",
    topic: "Plinth checking · Drawing",
    who: "rk",
    priority: "High",
    column: "In progress",
    deadline: "27 Dec 2026",
    when: "Due tomorrow",
    whenTone: "warn",
    allotted: "21 Dec",
    updated: "24 Dec",
    notes: "Show setback lines from TP letter.",
    checklist: list(2, "Column layout", "Plinth levels", "Setback lines"),
    comments: [{ who: "rk", when: "24 Dec", text: "Moved to In progress." }],
  },
  {
    id: "plinth-photos",
    title: "Site photos for plinth file",
    projectId: "hinjewadi-it-park",
    topic: "Plinth checking",
    who: "rs",
    priority: "High",
    column: "In progress",
    deadline: "24 Dec 2026",
    when: "2 days overdue",
    whenTone: "danger",
    allotted: "18 Dec",
    updated: "24 Dec",
    checklist: list(
      4,
      "North side",
      "South side",
      "East side",
      "West side",
      "Plinth level marking",
      "Setback marking",
      "Column starters",
      "Approach road",
    ),
    comments: [],
  },
  {
    id: "water-fee-receipt",
    title: "Water NOC fee receipt to file",
    projectId: "sharma-residence",
    topic: "Building permission · Water NOC",
    who: "ap",
    priority: "Low",
    column: "Done",
    deadline: "09 Dec 2026",
    when: "Deadline 09 Dec",
    whenTone: "muted",
    doneOn: "09 Dec",
    allotted: "05 Dec",
    updated: "09 Dec",
    checklist: list(1, "Water NOC fee receipt"),
    comments: [],
  },
  {
    id: "setback-certificate",
    title: "Set Back Certificate from TP dept",
    projectId: "saswad-complex",
    topic: "Plinth checking · Set Back Certificate",
    who: "sd",
    priority: "High",
    column: "Done",
    deadline: "18 Dec 2026",
    when: "Deadline 18 Dec",
    whenTone: "muted",
    doneOn: "17 Dec",
    allotted: "08 Dec",
    updated: "17 Dec",
    checklist: list(2, "Application to TP dept", "Certificate (received)"),
    comments: [
      { who: "sd", when: "17 Dec", text: "Certificate received and filed." },
      { who: "admin", when: "15 Dec", text: "Please follow up, the client is asking." },
      { who: "sd", when: "12 Dec", text: "Site measured by the TP dept." },
      { who: "sd", when: "09 Dec", text: "Application submitted." },
    ],
  },
  {
    id: "area-statement",
    title: "Area statement and FSI calculation",
    projectId: "sharma-residence",
    topic: "Building permission · BPA",
    who: "pj",
    priority: "Medium",
    column: "Done",
    deadline: "15 Dec 2026",
    when: "Deadline 15 Dec",
    whenTone: "muted",
    doneOn: "14 Dec",
    allotted: "08 Dec",
    updated: "14 Dec",
    checklist: list(3, "Plot area check", "Built-up area table", "FSI calculation"),
    comments: [{ who: "pj", when: "14 Dec", text: "Final sheet added to the BPA file." }],
  },
];

/** Staff can change only their own cards. */
export const isMyTask = (t: BoardTask) => t.who === me.staffId;

/** The date line on a card: its deadline, or when it was finished. */
export function taskDue(t: BoardTask) {
  if (t.column !== "Done") return { text: t.when, tone: t.whenTone };
  return { text: t.doneOn ? `Done ${t.doneOn}` : "Done", tone: "success" as const };
}

export const isOverdue = (t: BoardTask) => t.column !== "Done" && t.when.includes("overdue");
