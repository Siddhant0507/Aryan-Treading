import type { Priority, WorkStatus } from "@/lib/data/work";

/** The signed-in staff member's own work (Amit Pawar), as on the staff screens. */

export type MyWork = {
  id: string;
  title: string;
  priority: Priority;
  project: string;
  topic: string;
  /** Office or department, shown on the detail screen. */
  office: string;
  authority: string;
  deadline: string;
  when: string;
  /** Due today or overdue: shown in red. */
  late: boolean;
  progress: number;
  status: WorkStatus;
  allotted: string;
  note?: string;
  docs: { name: string; done: boolean }[];
};

export const me = {
  staffId: "ap" as const,
  firstName: "Amit",
  date: "Saturday, 26 Dec",
  longDate: "Saturday, 26 December 2026",
};

export const myWork: MyWork[] = [
  {
    id: "water-noc",
    title: "Submit Water NOC application",
    priority: "High",
    project: "Sharma Residence, Wakad",
    topic: "Water NOC",
    office: "PCMC Water Dept.",
    authority: "PCMC",
    deadline: "26 Dec",
    when: "Due today",
    late: true,
    progress: 80,
    status: "In progress",
    allotted: "20 Dec",
    note: "Carry tax receipt original. Get inward number stamped.",
    docs: [
      { name: "Water NOC application form", done: true },
      { name: "Water demand calculation", done: true },
      { name: "Plumbing layout drawing", done: true },
      { name: "Property tax paid receipt", done: false },
    ],
  },
  {
    id: "dp-opinion",
    title: "Follow up DP opinion at TP office",
    priority: "High",
    project: "Talegaon Row Houses",
    topic: "DP opinion",
    office: "Talegaon Dabhade Nagar Parishad, TP office",
    authority: "Nagar Parishad",
    deadline: "20 Dec",
    when: "6 days overdue",
    late: true,
    progress: 40,
    status: "In progress",
    allotted: "12 Dec",
    note: "Meet Assistant Town Planner.",
    docs: [
      { name: "DP opinion application", done: true },
      { name: "Survey map", done: true },
      { name: "Zone certificate", done: false },
    ],
  },
  {
    id: "premium-fsi",
    title: "Pay premium FSI challan",
    priority: "Medium",
    project: "Hinjewadi IT Park Phase 2",
    topic: "Fees",
    office: "PMRDA accounts",
    authority: "PMRDA",
    deadline: "22 Dec",
    when: "4 days overdue",
    late: true,
    progress: 0,
    status: "Pending",
    allotted: "15 Dec",
    docs: [{ name: "Premium FSI challan", done: false }],
  },
  {
    id: "garden-noc",
    title: "Collect Garden NOC letter",
    priority: "Low",
    project: "Patil Bungalow, Moshi",
    topic: "Garden NOC",
    office: "PCMC Garden Dept.",
    authority: "PCMC",
    deadline: "02 Jan",
    when: "7 days left",
    late: false,
    progress: 20,
    status: "Pending",
    allotted: "22 Dec",
    docs: [{ name: "Garden NOC letter (received)", done: false }],
  },
  {
    id: "water-fee-receipt",
    title: "Water NOC fee receipt to file",
    priority: "Low",
    project: "Sharma Residence, Wakad",
    topic: "Water NOC",
    office: "Office file",
    authority: "PCMC",
    deadline: "09 Dec",
    when: "Done",
    late: false,
    progress: 100,
    status: "Done",
    allotted: "05 Dec",
    docs: [{ name: "Water NOC fee receipt", done: true }],
  },
];

export const myWorkById = (id: string) => myWork.find((w) => w.id === id);

/** Projects the staff member works on, for the desktop home. */
export const myProjectIds = [
  "sharma-residence",
  "hinjewadi-it-park",
  "saswad-complex",
  "talegaon-row-houses",
];

/** Missing and pending documents to collect, for the desktop home. */
export const docsToCollect = [
  { name: "Septic tank / STP design", where: "Sharma Residence · Drainage NOC", status: "Missing" as const },
  { name: "Indemnity bond and undertaking", where: "Sharma Residence · Building plan", status: "Missing" as const },
  { name: "Licensed plumber certificate", where: "Sharma Residence · Drainage NOC", status: "Pending" as const },
];
