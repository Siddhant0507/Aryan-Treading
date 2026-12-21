/**
 * Admin sample data taken from the design canvas. Design phase only: replaced by
 * Supabase queries later (PLAN.md, section 6). Customer-update fields are left out (deferred).
 */

export type Tone = "info" | "success" | "peach" | "purple" | "gray" | "warn";
export type Priority = "high" | "medium" | "low";
export type BoardStatus = "todo" | "in_progress" | "done";

export const people = {
  RP: { name: "Ramesh Patil", initials: "RP", tone: "info" },
  AD: { name: "Anita Desai", initials: "AD", tone: "success" },
  SY: { name: "Suresh Yadav", initials: "SY", tone: "peach" },
  VS: { name: "Vikram Singh", initials: "VS", tone: "purple" },
  KM: { name: "Kiran More", initials: "KM", tone: "info" },
  MS: { name: "Manoj Sawant", initials: "MS", tone: "gray" },
  NA: { name: "Naru", initials: "NA", tone: "gray" },
} as const satisfies Record<
  string,
  { name: string; initials: string; tone: Tone }
>;

export type PersonId = keyof typeof people;

/* ---------- Projects ---------- */

export type ProjectType =
  "Metro" | "Industrial" | "Infrastructure" | "Commercial";
export type ProjectState = "in_progress" | "planning" | "on_hold" | "completed";

export const projects: {
  id: string;
  short: string;
  name: string;
  customer: string;
  type: ProjectType;
  status: ProjectState;
  progress: number;
  due: string;
  tag: Tone;
}[] = [
  {
    id: "metro-canopy",
    short: "Metro canopy",
    name: "Metro station canopy steel structure",
    customer: "City Metro Rail · Package 4",
    type: "Metro",
    status: "in_progress",
    progress: 62,
    due: "28 Feb 2027",
    tag: "info",
  },
  {
    id: "peb-warehouse",
    short: "PEB warehouse",
    name: "PEB warehouse structure",
    customer: "Shree Logistics Park",
    type: "Industrial",
    status: "in_progress",
    progress: 81,
    due: "15 Jan 2027",
    tag: "purple",
  },
  {
    id: "metro-depot",
    short: "Metro depot",
    name: "Metro depot staircases and railings",
    customer: "City Metro Rail · Depot works",
    type: "Metro",
    status: "on_hold",
    progress: 24,
    due: "10 Mar 2027",
    tag: "warn",
  },
  {
    id: "factory-mezzanine",
    short: "Factory mezzanine",
    name: "Factory mezzanine floor",
    customer: "Patel Engineering Works",
    type: "Industrial",
    status: "planning",
    progress: 5,
    due: "30 Apr 2027",
    tag: "gray",
  },
  {
    id: "foot-overbridge",
    short: "Foot overbridge",
    name: "Pedestrian foot overbridge",
    customer: "Municipal Corporation, Ward 9",
    type: "Infrastructure",
    status: "in_progress",
    progress: 47,
    due: "31 Mar 2027",
    tag: "success",
  },
  {
    id: "showroom-canopy",
    short: "Showroom canopy",
    name: "Showroom canopy and cladding",
    customer: "Om Motors",
    type: "Commercial",
    status: "completed",
    progress: 100,
    due: "30 Nov 2026",
    tag: "peach",
  },
];

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

export const projectCounts = {
  all: projects.length,
  in_progress: projects.filter((p) => p.status === "in_progress").length,
  planning: projects.filter((p) => p.status === "planning").length,
  on_hold: projects.filter((p) => p.status === "on_hold").length,
  completed: projects.filter((p) => p.status === "completed").length,
};

/** Header details for the project detail page (only the canopy project is drawn in the design). */
export const projectDetails: Record<
  string,
  {
    po: string;
    contact: string;
    stagesDone: string;
    start: string;
    tonnage: string;
    description: string;
    contactName: string;
    stages: {
      name: string;
      assignee: string;
      due: string;
      dueLate?: boolean;
      progress: number;
      status: "done" | "in_progress" | "blocked" | "todo";
    }[];
  }
> = {
  "metro-canopy": {
    po: "PO 4471",
    contact: "Mr. Kulkarni · +91 98XXX XXX21",
    stagesDone: "5 of 8 stages done",
    start: "01 Nov 2026",
    tonnage: "142 t of 230 t fabricated",
    description:
      "Fabrication, painting and erection of steel canopy structures for 3 metro stations.",
    contactName: "Mr. Kulkarni",
    stages: [
      {
        name: "Shop drawings approval",
        assignee: "Vikram Singh",
        due: "10 Nov",
        progress: 100,
        status: "done",
      },
      {
        name: "Raw material: plates and ISMB sections",
        assignee: "Procurement",
        due: "20 Nov",
        progress: 100,
        status: "done",
      },
      {
        name: "Cutting and fabrication",
        assignee: "Ramesh Patil",
        due: "05 Jan",
        progress: 70,
        status: "in_progress",
      },
      {
        name: "Welding and NDT inspection",
        assignee: "Anita Desai",
        due: "17 Dec",
        dueLate: true,
        progress: 45,
        status: "blocked",
      },
      {
        name: "Sand blasting and painting",
        assignee: "Suresh Yadav",
        due: "20 Jan",
        progress: 30,
        status: "in_progress",
      },
      {
        name: "Dispatch and site erection",
        assignee: "Vikram Singh",
        due: "28 Feb",
        progress: 0,
        status: "todo",
      },
    ],
  },
};

/* ---------- Tasks (board) ---------- */

export type BoardTask = {
  key: string;
  projectId: string;
  title: string;
  status: BoardStatus;
  priority: Priority;
  due: string;
  dueLate?: boolean;
  assignee: PersonId;
  progress?: number;
  blocked?: string;
};

export const boardTasks: BoardTask[] = [
  {
    key: "MC-21",
    projectId: "metro-canopy",
    title: "Dispatch plan and truck schedule",
    status: "todo",
    priority: "medium",
    due: "10 Feb",
    assignee: "VS",
  },
  {
    key: "PW-12",
    projectId: "peb-warehouse",
    title: "Roof sheeting and flashing",
    status: "todo",
    priority: "high",
    due: "08 Jan",
    assignee: "VS",
  },
  {
    key: "MD-04",
    projectId: "metro-depot",
    title: "Base plates and anchor bolts",
    status: "todo",
    priority: "low",
    due: "12 Jan",
    assignee: "RP",
  },
  {
    key: "MC-22",
    projectId: "metro-canopy",
    title: "Final paint DFT report",
    status: "todo",
    priority: "medium",
    due: "25 Jan",
    assignee: "AD",
  },
  {
    key: "MC-14",
    projectId: "metro-canopy",
    title: "Cutting and fabrication, rafters R1 to R16",
    status: "in_progress",
    priority: "high",
    due: "05 Jan",
    assignee: "RP",
    progress: 70,
  },
  {
    key: "MC-17",
    projectId: "metro-canopy",
    title: "NDT inspection, trusses T1 to T6",
    status: "in_progress",
    priority: "high",
    due: "17 Dec",
    dueLate: true,
    assignee: "AD",
    progress: 45,
    blocked: "awaiting UT machine calibration",
  },
  {
    key: "PW-09",
    projectId: "peb-warehouse",
    title: "Portal frame columns, bay 3 and 4",
    status: "in_progress",
    priority: "medium",
    due: "Today",
    assignee: "RP",
    progress: 85,
  },
  {
    key: "MC-18",
    projectId: "metro-canopy",
    title: "Sand blasting and primer, columns",
    status: "in_progress",
    priority: "medium",
    due: "20 Jan",
    assignee: "SY",
    progress: 30,
  },
  {
    key: "PW-10",
    projectId: "peb-warehouse",
    title: "Purlin erection, bay 3",
    status: "in_progress",
    priority: "low",
    due: "30 Dec",
    assignee: "VS",
    progress: 60,
  },
  {
    key: "MC-02",
    projectId: "metro-canopy",
    title: "Shop drawings approval",
    status: "done",
    priority: "high",
    due: "10 Nov",
    assignee: "VS",
    progress: 100,
  },
  {
    key: "MC-05",
    projectId: "metro-canopy",
    title: "Raw material: plates and ISMB sections",
    status: "done",
    priority: "medium",
    due: "20 Nov",
    assignee: "KM",
    progress: 100,
  },
  {
    key: "PW-03",
    projectId: "peb-warehouse",
    title: "Anchor bolt layout at site",
    status: "done",
    priority: "medium",
    due: "02 Dec",
    assignee: "VS",
    progress: 100,
  },
];

export function getTask(key: string) {
  return boardTasks.find((t) => t.key.toLowerCase() === key.toLowerCase());
}

export const boardColumns: {
  status: BoardStatus;
  label: "To do" | "In progress" | "Done";
  dot: string;
  note?: string;
}[] = [
  { status: "todo", label: "To do", dot: "bg-ink-dot" },
  {
    status: "in_progress",
    label: "In progress",
    dot: "bg-brand",
    note: "1 blocked",
  },
  {
    status: "done",
    label: "Done",
    dot: "bg-success-strong",
    note: "This sprint",
  },
];

/** Full detail for MC-14, the task drawn in the design. Other tasks show empty sections. */
export const taskDetails: Record<
  string,
  {
    description: string;
    checklist: { label: string; done: boolean }[];
    files: { name: string; kind: "pdf" | "sheet" }[];
    activity: { who: PersonId; when: string; text: string; photos?: number }[];
    start: string;
    dueFull: string;
    hours: string;
    created: string;
  }
> = {
  "MC-14": {
    description:
      "Cut and fabricate 16 rafters as per drawing MC-SD-07 Rev B. Material: E350 plates, 12 mm and 16 mm. Fit-up to be checked by QC before full welding.",
    checklist: [
      { label: "Plate cutting on CNC", done: true },
      { label: "Rafters R1 to R6 welded", done: true },
      { label: "Rafters R7 to R10 welded", done: true },
      { label: "Rafters R11 to R16 welded", done: false },
      { label: "QC fit-up sign-off", done: false },
    ],
    files: [
      { name: "MC-SD-07 Rev B.pdf", kind: "pdf" },
      { name: "Cutting list.xlsx", kind: "sheet" },
    ],
    activity: [
      {
        who: "RP",
        when: "today, 6:10 PM",
        text: "Logged 8 h. Welded rafters R7 to R10, fit-up checked for R11. Progress 60% to 70%.",
        photos: 2,
      },
      {
        who: "AD",
        when: "yesterday",
        text: "Fit-up for R1 to R6 approved. Weld size as per drawing.",
      },
      {
        who: "NA",
        when: "15 Dec",
        text: "Changed due date from 30 Dec to 05 Jan.",
      },
    ],
    start: "01 Dec 2026",
    dueFull: "05 Jan 2027",
    hours: "46 h of 80 h estimated",
    created: "Created 28 Nov by Naru · Updated today",
  },
};

/* ---------- Employees ---------- */

export const departments = [
  "Workshop",
  "QC",
  "Paint shop",
  "Site",
  "Office",
] as const;

export const employees: {
  id: PersonId;
  designation: string;
  department: (typeof departments)[number];
  open: number;
  done: number;
  hours: number;
  lastLog: string;
  lastLogLate?: boolean;
  active: boolean;
  phone: string;
  /** Only drawn for Anita Desai in the design. */
  employeeId?: string;
  joined?: string;
  email?: string;
}[] = [
  {
    id: "RP",
    designation: "Fabrication supervisor",
    department: "Workshop",
    open: 6,
    done: 14,
    hours: 46,
    lastLog: "Today",
    active: true,
    phone: "+91 98XXX XXX10",
  },
  {
    id: "AD",
    designation: "QC inspector",
    department: "QC",
    open: 4,
    done: 9,
    hours: 38,
    lastLog: "2 days ago",
    lastLogLate: true,
    active: true,
    phone: "+91 98XXX XXX11",
    employeeId: "AT-0118",
    joined: "Joined June 2021",
    email: "anita.desai@aryantreadings.in",
  },
  {
    id: "SY",
    designation: "Blasting and painting",
    department: "Paint shop",
    open: 3,
    done: 11,
    hours: 44,
    lastLog: "Today",
    active: true,
    phone: "+91 98XXX XXX12",
  },
  {
    id: "VS",
    designation: "Site erection lead",
    department: "Site",
    open: 5,
    done: 8,
    hours: 51,
    lastLog: "Today",
    active: true,
    phone: "+91 98XXX XXX13",
  },
  {
    id: "KM",
    designation: "Procurement",
    department: "Office",
    open: 2,
    done: 6,
    hours: 40,
    lastLog: "Yesterday",
    active: true,
    phone: "+91 98XXX XXX14",
  },
  {
    id: "MS",
    designation: "Welder",
    department: "Workshop",
    open: 0,
    done: 22,
    hours: 0,
    lastLog: "12 Nov",
    active: false,
    phone: "+91 98XXX XXX15",
  },
];

/* ---------- Work logs ---------- */

export const workLogs: {
  date: string;
  who: PersonId;
  taskKey: string;
  taskTitle: string;
  projectId: string;
  note: string;
  photos?: number;
  hours: string;
}[] = [
  {
    date: "20 Dec",
    who: "RP",
    taskKey: "MC-14",
    taskTitle: "Cutting and fabrication",
    projectId: "metro-canopy",
    note: "Welded rafters R7 to R10, fit-up checked for R11.",
    photos: 2,
    hours: "8 h",
  },
  {
    date: "20 Dec",
    who: "SY",
    taskKey: "MC-18",
    taskTitle: "Sand blasting and primer",
    projectId: "metro-canopy",
    note: "Blasted 4.2 t columns, primer coat started.",
    hours: "7.5 h",
  },
  {
    date: "20 Dec",
    who: "VS",
    taskKey: "PW-10",
    taskTitle: "Purlin erection",
    projectId: "peb-warehouse",
    note: "Erected 6 purlins at bay 3. Crane available till 5 PM.",
    photos: 2,
    hours: "9 h",
  },
  {
    date: "19 Dec",
    who: "KM",
    taskKey: "PW-12",
    taskTitle: "Roof sheeting",
    projectId: "peb-warehouse",
    note: "Followed up with supplier for ISMB 300 delivery, now 23 Dec.",
    hours: "6 h",
  },
  {
    date: "19 Dec",
    who: "RP",
    taskKey: "PW-09",
    taskTitle: "Portal frame columns",
    projectId: "peb-warehouse",
    note: "Columns C7 and C8 welded, ready for QC.",
    hours: "8.5 h",
  },
  {
    date: "18 Dec",
    who: "AD",
    taskKey: "MC-17",
    taskTitle: "NDT inspection",
    projectId: "metro-canopy",
    note: "UT done for T1 and T2. T3 onwards waiting for calibration.",
    photos: 2,
    hours: "7 h",
  },
];

export const workLogStats = [
  { label: "Total hours", value: "412 h" },
  { label: "Log entries", value: "58" },
  { label: "Most hours", value: "Metro canopy" },
  { label: "Missing logs today", value: "Anita, Kiran", danger: true },
];

/* ---------- New project ---------- */

export const stageTemplates = [
  {
    id: "standard",
    label: "Standard steel structure (6 stages)",
    stages: [
      "Shop drawings approval",
      "Raw material procurement",
      "Cutting and fabrication",
      "Welding and NDT inspection",
      "Sand blasting and painting",
      "Dispatch and site erection",
    ],
  },
  {
    id: "railings",
    label: "Railings and staircases (4 stages)",
  },
  { id: "blank", label: "Blank" },
];
