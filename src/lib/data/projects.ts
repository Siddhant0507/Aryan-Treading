import type { AuthorityId } from "@/lib/data/authorities";
import type { StaffId } from "@/lib/data/staff";

/** Sample approval projects, as drawn on the dashboard, Approvals list and project page. */

/** Where each of the three stages stands. */
export type StageState = "done" | "active" | "hold" | "idle";

export type TrackStep = {
  title: string;
  detail: string;
  state: "done" | "active" | "idle";
  nocs?: { label: string; state: "done" | "active" | "hold" | "na" }[];
};

export type Project = {
  id: string;
  name: string;
  client: string;
  authority: AuthorityId;
  location: string;
  /** Short name for lists ("Sharma Residence"). */
  short: string;
  stages: [StageState, StageState, StageState];
  /** One line on where it stands now. */
  status: string;
  docs: { done: number; total: number; missing: number };
  progress: number;
  use: string;
  ward: string;
  lead: StaffId;
  team: StaffId[];
  completion: string;
  clientPhone: string;
  clientEmail: string;
  lastUpdate: string;
};

export const projects: Project[] = [
  {
    id: "sharma-residence",
    name: "Sharma Residence, Wakad",
    short: "Sharma Residence",
    client: "Mr. Anil Sharma",
    authority: "pcmc",
    location: "Wakad · S. No. 112/2",
    stages: ["active", "idle", "idle"],
    status: "Water and Drainage NOC under scrutiny",
    docs: { done: 41, total: 61, missing: 3 },
    progress: 58,
    use: "Residential · G+3 · Plot 500 sq m",
    ward: "Ward D, PCMC",
    lead: "sd",
    team: ["sd", "ap", "rk"],
    completion: "Mar 2028",
    clientPhone: "+91 98XXX XX112",
    clientEmail: "anil.sharma@email.example",
    lastUpdate: "18 Dec on WhatsApp",
  },
  {
    id: "hinjewadi-it-park",
    name: "Hinjewadi IT Park Phase 2",
    short: "Hinjewadi IT Park",
    client: "Techspace Developers",
    authority: "pmrda",
    location: "Maan, Mulshi · Gat 388",
    stages: ["done", "active", "idle"],
    status: "Set Back Certificate applied with TP dept.",
    docs: { done: 58, total: 70, missing: 1 },
    progress: 72,
    use: "Commercial · G+7 · Plot 8,200 sq m",
    ward: "Mulshi taluka, PMRDA",
    lead: "rk",
    team: ["rk", "rs", "ap"],
    completion: "Dec 2027",
    clientPhone: "+91 98XXX XX310",
    clientEmail: "projects@techspace.example",
    lastUpdate: "21 Dec by email",
  },
  {
    id: "saswad-complex",
    name: "Saswad Commercial Complex",
    short: "Saswad Complex",
    client: "Mr. Rajesh Jagtap",
    authority: "np",
    location: "Saswad NP · CTS 1450",
    stages: ["done", "done", "active"],
    status: "OC site inspection on 30 Dec",
    docs: { done: 71, total: 76, missing: 0 },
    progress: 90,
    use: "Commercial · G+2 · Plot 1,100 sq m",
    ward: "Saswad Nagar Parishad",
    lead: "sd",
    team: ["sd", "ap"],
    completion: "Feb 2027",
    clientPhone: "+91 98XXX XX455",
    clientEmail: "rajesh.jagtap@email.example",
    lastUpdate: "22 Dec on WhatsApp",
  },
  {
    id: "patil-bungalow",
    name: "Patil Bungalow, Moshi",
    short: "Patil Bungalow",
    client: "Mrs. Sunita Patil",
    authority: "pcmc",
    location: "Moshi · S. No. 45/1",
    stages: ["active", "idle", "idle"],
    status: "BPA file being prepared",
    docs: { done: 6, total: 48, missing: 2 },
    progress: 15,
    use: "Residential · G+1 · Plot 300 sq m",
    ward: "Ward C, PCMC",
    lead: "pj",
    team: ["pj", "rk"],
    completion: "Jun 2028",
    clientPhone: "+91 98XXX XX567",
    clientEmail: "sunita.patil@email.example",
    lastUpdate: "04 Dec on WhatsApp",
  },
  {
    id: "talegaon-row-houses",
    name: "Talegaon Row Houses",
    short: "Talegaon Row Houses",
    client: "Om Sai Builders",
    authority: "np",
    location: "Talegaon Dabhade NP · S. No. 210",
    stages: ["hold", "idle", "idle"],
    status: "DP opinion awaited from Town Planning",
    docs: { done: 14, total: 55, missing: 3 },
    progress: 30,
    use: "Residential · 12 row houses · Plot 2,400 sq m",
    ward: "Talegaon Dabhade Nagar Parishad",
    lead: "ap",
    team: ["ap", "rk"],
    completion: "Oct 2028",
    clientPhone: "+91 98XXX XX678",
    clientEmail: "omsai.builders@email.example",
    lastUpdate: "02 Dec by email",
  },
  {
    id: "chakan-warehouse",
    name: "Chakan Warehouse",
    short: "Chakan Warehouse",
    client: "Shree Logistics",
    authority: "pmrda",
    location: "Chakan · Gat 615",
    stages: ["done", "done", "done"],
    status: "OC received 02 Dec 2026",
    docs: { done: 64, total: 64, missing: 0 },
    progress: 100,
    use: "Industrial · Ground · Plot 6,000 sq m",
    ward: "Khed taluka, PMRDA",
    lead: "rs",
    team: ["rs", "ap"],
    completion: "Completed Dec 2026",
    clientPhone: "+91 98XXX XX789",
    clientEmail: "admin@shreelogistics.example",
    lastUpdate: "02 Dec on WhatsApp",
  },
];

export function projectById(id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}

/** Dashboard pipeline: the four projects drawn there. */
export const pipelineIds = [
  "sharma-residence",
  "hinjewadi-it-park",
  "saswad-complex",
  "talegaon-row-houses",
];

/** Stage 1 track for the Sharma Residence, as drawn on the project page. */
export const sharmaTrack: TrackStep[] = [
  {
    title: "DP opinion and zone certificate",
    detail: "Received 12 Nov · Town Planning, PCMC · R2 zone, 18 m DP road",
    state: "done",
  },
  {
    title: "BPA file submitted on PCMC online portal",
    detail: "20 Nov · by Amit Pawar · Inward no. BP/2026/4471",
    state: "done",
  },
  {
    title: "Scrutiny fee paid",
    detail: "21 Nov · ₹38,400 · receipt SC-88213",
    state: "done",
  },
  {
    title: "NOCs under Building permission",
    detail: "5 of 6 needed · Drainage NOC in scrutiny since 15 Dec",
    state: "active",
    nocs: [
      { label: "Water NOC ✓", state: "done" },
      { label: "Drainage NOC · scrutiny", state: "active" },
      { label: "Garden NOC ✓", state: "done" },
      { label: "Property tax NOC ✓", state: "done" },
      { label: "Tree authority · pending", state: "hold" },
      { label: "Fire NOC · N/A, below 15 m", state: "na" },
    ],
  },
  {
    title: "Development charges challan",
    detail: "Estimated ₹1,85,000 · due after NOCs",
    state: "idle",
  },
  {
    title: "Building permission and commencement certificate issued",
    detail: "Expected by 20 Jan 2027",
    state: "idle",
  },
];

/** What each later stage holds, listed while it is locked. */
export const stageContents: Record<1 | 2, string[]> = {
  1: [
    "Plinth completion intimation to PCMC",
    "Set Back Certificate from TP department",
    "Plinth checking certificate",
  ],
  2: [
    "Completion notice with as-built drawings",
    "Final Fire, Water, Drainage and Lift NOCs",
    "Occupancy certificate issued",
  ],
};

/** Choices in the Update stage popup. */
export const stageUpdates = [
  {
    title: "Drainage NOC received",
    detail: "Marks the NOC done in the track and checklist",
  },
  {
    title: "Development charges challan paid",
    detail: "Adds a fee entry with receipt no.",
  },
  {
    title: "Building permission approved",
    detail: "Unlocks Stage 2, Plinth checking",
  },
  { title: "Put project on hold", detail: "Shows amber in the pipeline" },
];
