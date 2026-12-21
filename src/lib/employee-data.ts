/**
 * Sample data for the employee app (signed in as Ramesh Patil), taken from the
 * design canvas. Replaced by Supabase queries later.
 */

export type MyBoardTask = {
  key: string;
  title: string;
  project: string; // short project name, e.g. "Metro canopy"
  projectFull: string;
  status: "todo" | "in_progress" | "done";
  due: string; // e.g. "05 Jan"
  dueToday?: boolean;
  progress?: number;
  priority: "High" | "Medium" | "Low";
};

export const myBoardTasks: MyBoardTask[] = [
  {
    key: "MC-14",
    title: "Cutting and fabrication, rafters R1 to R16",
    project: "Metro canopy",
    projectFull: "Metro station canopy steel structure",
    status: "in_progress",
    due: "05 Jan",
    progress: 70,
    priority: "High",
  },
  {
    key: "PW-09",
    title: "Portal frame columns, bay 3 and 4",
    project: "PEB warehouse",
    projectFull: "PEB warehouse structure",
    status: "in_progress",
    due: "today",
    dueToday: true,
    progress: 85,
    priority: "Medium",
  },
  {
    key: "MD-04",
    title: "Base plates and anchor bolts",
    project: "Metro depot",
    projectFull: "Metro depot staircases and railings",
    status: "todo",
    due: "12 Jan",
    priority: "Low",
  },
  {
    key: "MC-23",
    title: "Gusset plates for trusses",
    project: "Metro canopy",
    projectFull: "Metro station canopy steel structure",
    status: "todo",
    due: "15 Jan",
    priority: "Medium",
  },
  {
    key: "MD-07",
    title: "Stair stringers",
    project: "Metro depot",
    projectFull: "Metro depot staircases and railings",
    status: "todo",
    due: "20 Jan",
    priority: "Medium",
  },
];

/** Done count and on-time figure shown on My board (the done tasks themselves aren't drawn). */
export const doneThisMonth = { count: 14, onTime: 9 };

export function getMyTask(key: string) {
  return myBoardTasks.find((t) => t.key === key);
}

/** Task detail content. Only MC-14 is drawn in the design. */
export const myTaskDetails: Record<
  string,
  {
    hoursLogged: string;
    description: string;
    files: string[];
    checklist: { label: string; done: boolean }[];
    comments: { who: "AD"; name: string; when: string; text: string }[];
  }
> = {
  "MC-14": {
    hoursLogged: "46 h logged",
    description:
      "Cut and fabricate 16 rafters as per drawing MC-SD-07 Rev B. E350 plates, 12 mm and 16 mm. QC to check fit-up before full welding.",
    files: ["MC-SD-07 Rev B.pdf"],
    checklist: [
      { label: "Plate cutting on CNC", done: true },
      { label: "Rafters R1 to R6 welded", done: true },
      { label: "Rafters R7 to R10 welded", done: true },
      { label: "Rafters R11 to R16 welded", done: false },
      { label: "QC fit-up sign-off", done: false },
    ],
    comments: [
      {
        who: "AD",
        name: "Anita Desai",
        when: "yesterday",
        text: "Fit-up for R1 to R6 approved.",
      },
    ],
  },
};

export const blockerReasons = [
  "Material not available",
  "Machine or tool breakdown",
  "Waiting for drawing or approval",
  "Waiting for QC inspection",
  "Other",
];

/* ---------- Work history ---------- */

export const weekHours = {
  label: "14 to 20 Dec",
  total: "46 h",
  days: [
    { day: "Mon", hours: 8 },
    { day: "Tue", hours: 9 },
    { day: "Wed", hours: 7.5 },
    { day: "Thu", hours: 8 },
    { day: "Fri", hours: 8.5 },
    { day: "Sat", hours: 5 },
    { day: "Sun", hours: 0 },
  ],
};

export const historyDays: {
  date: string;
  total: string;
  entries: {
    task: string;
    project: string;
    hours: string;
    note: string;
    photos?: number;
  }[];
}[] = [
  {
    date: "Sat, 19 Dec",
    total: "5 h",
    entries: [
      {
        task: "Portal frame columns, bay 3 and 4",
        project: "PEB warehouse",
        hours: "5 h",
        note: "Columns C7 and C8 welded, ready for QC.",
        photos: 2,
      },
    ],
  },
  {
    date: "Fri, 18 Dec",
    total: "8.5 h",
    entries: [
      {
        task: "Cutting and fabrication, rafters",
        project: "Metro canopy",
        hours: "6 h",
        note: "Rafters R5 and R6 welded.",
      },
      {
        task: "Portal frame columns",
        project: "PEB warehouse",
        hours: "2.5 h",
        note: "Marking and cutting for C7, C8.",
      },
    ],
  },
  {
    date: "Thu, 17 Dec",
    total: "8 h",
    entries: [
      {
        task: "Cutting and fabrication, rafters",
        project: "Metro canopy",
        hours: "8 h",
        note: "Welded R3 and R4, fit-up for R5.",
      },
    ],
  },
];

/* ---------- Profile ---------- */

export const myProfile = {
  name: "Ramesh Patil",
  designation: "Fabrication supervisor",
  department: "Workshop",
  employeeId: "AT-0142",
  stats: [
    { value: "14", label: "Tasks done this month" },
    { value: "182 h", label: "Hours this month" },
    { value: "86%", label: "Done on time" },
  ],
  mobile: "+91 98XXX XXX10",
  email: "ramesh.patil@aryantreadings.in",
  joined: "March 2019",
  reportsTo: "Naru (Admin)",
  certificates: [
    {
      name: "Welder qualification (6G, SMAW)",
      note: "Valid till Aug 2027",
      status: "valid" as const,
    },
    {
      name: "Height work safety training",
      note: "Expires 15 Jan 2027",
      status: "renew" as const,
    },
    {
      name: "Fabrication drawing reading",
      note: "Completed 2024",
      status: "valid" as const,
    },
  ],
};
