import type { StaffId } from "@/lib/data/staff";

/** Site visit log, as on the Site visits page and the dashboard. */

export type Visit = {
  id: string;
  date: string;
  short: string;
  who: StaffId;
  projectId: string;
  project: string;
  stage: string;
  /** One line for the dashboard list. */
  summary: string;
  label: string;
  observations: string;
  issue?: string;
  photos: number;
  complete: number;
  next: string;
};

export const visits: Visit[] = [
  {
    id: "v1",
    date: "24 Dec 2026",
    short: "24 Dec",
    who: "rs",
    projectId: "hinjewadi-it-park",
    project: "Hinjewadi IT Park Phase 2",
    stage: "Plinth checking",
    label: "Hinjewadi IT Park · plinth",
    summary: "plinth 100%, setback marked",
    observations:
      "Plinth complete. Setback lines marked as per TP letter. Column C7 offset 40 mm, within tolerance.",
    issue: "Front setback encroached by 0.3 m on east side, to be corrected",
    photos: 2,
    complete: 100,
    next: "03 Jan",
  },
  {
    id: "v2",
    date: "22 Dec 2026",
    short: "22 Dec",
    who: "sd",
    projectId: "saswad-complex",
    project: "Saswad Commercial Complex",
    stage: "Occupancy certificate",
    label: "Saswad Complex · OC check",
    summary: "fire exits OK, signage pending",
    observations: "Fire exits, staircases and lift ready. Rain water harvesting pit done.",
    issue: "Signage and fire extinguisher tags pending",
    photos: 2,
    complete: 95,
    next: "30 Dec",
  },
  {
    id: "v3",
    date: "20 Dec 2026",
    short: "20 Dec",
    who: "rs",
    projectId: "sharma-residence",
    project: "Sharma Residence, Wakad",
    stage: "Building permission",
    label: "Sharma Residence · site survey",
    summary: "boundary verified",
    observations: "Boundary and 18 m road width verified. Existing shed to be demolished.",
    photos: 1,
    complete: 0,
    next: "After building permission",
  },
];

export const visitStages = [
  "Plinth checking",
  "Building permission",
  "Occupancy certificate",
  "Slab / RCC",
  "Finishing",
];
