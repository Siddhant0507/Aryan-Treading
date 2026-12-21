/**
 * Sample data taken from the design. Design phase only: these will be replaced
 * by Supabase queries (see PLAN.md, section 6).
 */

export type ProjectStatus =
  "in_progress" | "on_hold" | "planning" | "completed";
export type TaskStatus = "todo" | "in_progress" | "done";

export const today = {
  long: "Sunday, 20 December 2026",
  short: "Sunday, 20 Dec",
};

export const adminUser = { name: "Naru", initials: "NA", role: "Admin" };

export const adminStats = [
  {
    label: "Active projects",
    value: "6",
    note: "2 metro contracts",
    tone: "default",
  },
  {
    label: "Open tasks",
    value: "38",
    note: "11 due this week",
    tone: "default",
  },
  {
    label: "Overdue tasks",
    value: "4",
    note: "Needs attention",
    tone: "danger",
  },
  {
    label: "Hours logged this week",
    value: "412",
    note: "by 14 employees",
    tone: "default",
  },
] as const;

export const projectProgress: {
  id: string;
  name: string;
  customer: string;
  status: ProjectStatus;
  due: string;
  progress: number;
  footnote: string;
}[] = [
  {
    id: "metro-canopy",
    name: "Metro station canopy steel structure",
    customer: "City Metro Rail · Package 4",
    status: "in_progress",
    due: "Due 28 Feb 2027",
    progress: 62,
    footnote: "5 of 8 stages done",
  },
  {
    id: "peb-warehouse",
    name: "PEB warehouse structure",
    customer: "Shree Logistics Park",
    status: "in_progress",
    due: "Due 15 Jan 2027",
    progress: 81,
    footnote: "7 of 9 stages done",
  },
  {
    id: "metro-depot",
    name: "Metro depot staircases and railings",
    customer: "City Metro Rail · Depot works",
    status: "on_hold",
    due: "Due 10 Mar 2027",
    progress: 24,
    footnote: "Waiting for revised drawings",
  },
];

export const overdueAndBlocked: {
  title: string;
  meta: string;
  label: string;
  tone: "danger" | "warn";
}[] = [
  {
    title: "NDT inspection, canopy trusses T1 to T6",
    meta: "Anita Desai · Metro canopy",
    label: "3 days late",
    tone: "danger",
  },
  {
    title: "ISMB 300 beams delivery",
    meta: "Procurement · PEB warehouse",
    label: "Blocked",
    tone: "warn",
  },
  {
    title: "Shop drawing revision R2",
    meta: "Vikram Singh · Depot staircases",
    label: "1 day late",
    tone: "danger",
  },
];

export const todaysLogs: {
  initials: string;
  name: string;
  hours: string;
  task: string;
  note: string;
  avatar: "info" | "peach" | "success";
}[] = [
  {
    initials: "RP",
    name: "Ramesh Patil",
    hours: "8 h",
    task: "Canopy fabrication",
    note: "Welded rafters R7 to R10, fit-up checked for R11.",
    avatar: "info",
  },
  {
    initials: "SY",
    name: "Suresh Yadav",
    hours: "7.5 h",
    task: "Sand blasting",
    note: "Blasted 4.2 t columns, primer coat started.",
    avatar: "peach",
  },
  {
    initials: "VS",
    name: "Vikram Singh",
    hours: "9 h",
    task: "Site erection",
    note: "Erected 6 purlins at warehouse bay 3.",
    avatar: "success",
  },
];

export const teamThisWeek: {
  name: string;
  role: string;
  open: number;
  done: number;
  hours: number;
  lastLog: string;
  lastLogLate?: boolean;
}[] = [
  {
    name: "Ramesh Patil",
    role: "Fabrication supervisor",
    open: 6,
    done: 14,
    hours: 46,
    lastLog: "Today",
  },
  {
    name: "Anita Desai",
    role: "QC inspector",
    open: 4,
    done: 9,
    hours: 38,
    lastLog: "2 days ago",
    lastLogLate: true,
  },
  {
    name: "Suresh Yadav",
    role: "Blasting and painting",
    open: 3,
    done: 11,
    hours: 44,
    lastLog: "Today",
  },
  {
    name: "Vikram Singh",
    role: "Site erection lead",
    open: 5,
    done: 8,
    hours: 51,
    lastLog: "Today",
  },
];

export const employeeUser = { firstName: "Ramesh", initials: "RP" };

export const employeeStats = [
  { label: "Open", value: "6" },
  { label: "Done", value: "14" },
  { label: "This week", value: "46 h" },
];

export const myTasks: {
  id: string;
  title: string;
  project: string;
  status: TaskStatus;
  due: string;
  dueToday?: boolean;
  progress?: number;
}[] = [
  {
    id: "MC-14",
    title: "Cutting and fabrication, rafters R1 to R16",
    project: "Metro station canopy steel structure",
    status: "in_progress",
    due: "Due 05 Jan",
    progress: 70,
  },
  {
    id: "PW-9",
    title: "Portal frame columns, bay 3 and 4",
    project: "PEB warehouse structure",
    status: "in_progress",
    due: "Due today",
    dueToday: true,
    progress: 85,
  },
  {
    id: "MD-04",
    title: "Base plates and anchor bolts",
    project: "Metro depot staircases and railings",
    status: "todo",
    due: "Due 12 Jan",
  },
];
