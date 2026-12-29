/** Shared by the project forms and the server actions that check them. */

import type { StageState } from "@/lib/data/projects";

export const buildingUses = [
  "Residential",
  "Commercial",
  "Mixed use",
  "Industrial",
  "Institutional",
] as const;

export const projectStatuses = [
  { value: "active", label: "Active" },
  { value: "hold", label: "On hold" },
  { value: "completed", label: "Completed" },
] as const;
export type ProjectStatus = (typeof projectStatuses)[number]["value"];

export type ProjectUpdateKind = "note" | "started" | "approved" | "hold" | "resume";

/** Value of "No lead yet" in the Project lead dropdown. */
export const noLead = "none";

/** A staff member who can lead a project. */
export type ProjectLead = { id: string; name: string; designation: string };

/** The stages every project starts with. Projects can add their own after them. */
export const standardStages = [
  {
    key: "bp",
    name: "Building permission",
    short: "BP",
    detail: "BPA file, NOCs, development charges, commencement certificate",
  },
  {
    key: "plinth",
    name: "Plinth checking",
    short: "Plinth",
    detail: "Plinth intimation, Set Back Certificate, plinth certificate",
  },
  {
    key: "oc",
    name: "Occupancy certificate",
    short: "OC",
    detail: "Completion notice, final NOCs, OC",
  },
] as const;

export const maxStages = 10;

export const stageDetail = (key: string) => standardStages.find((s) => s.key === key)?.detail;

export const stageStatuses = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "approved", label: "Approved" },
  { value: "not_needed", label: "Not needed" },
] as const;
export type StageStatus = (typeof stageStatuses)[number]["value"];

export type ProjectStage = {
  /** "bp", "plinth", "oc", or "custom-…" */
  key: string;
  name: string;
  status: StageStatus;
  /** When it started, or was approved. */
  date: string | null;
};

export const nocNames = [
  "Water NOC",
  "Drainage NOC",
  "Garden NOC",
  "Property tax NOC",
  "Tree authority NOC",
  "Fire NOC",
  "Electricity / MSEDCL",
  "Environment NOC",
  "Lift NOC",
  "Road / right of way",
  "Airport / AAI height",
] as const;
export const defaultNocs = nocNames.slice(0, 5);

/** The first stage still to be approved, or undefined when all are. */
export function currentStage(stages: ProjectStage[]) {
  return stages.find((s) => s.status === "not_started" || s.status === "in_progress");
}

/** The stages a project needs, each with the state it is drawn in. */
export function stageStates(p: { stages: ProjectStage[]; status: ProjectStatus }) {
  return p.stages
    .filter((s) => s.status !== "not_needed")
    .map((s) => {
      const working: StageState =
        p.status === "hold" ? "hold" : p.status === "completed" ? "idle" : "active";
      const state: StageState =
        s.status === "approved" ? "done" : s.status === "in_progress" ? working : "idle";
      return { ...s, short: standardStages.find((x) => x.key === s.key)?.short ?? s.name, state };
    });
}
