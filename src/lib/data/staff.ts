import type { Tone } from "@/components/kit/tone";

/** Sample staff and the signed-in admin, as drawn in the design. */

export type StaffId = "rk" | "pj" | "ap" | "sd" | "rs";

export type StaffMember = {
  id: StaffId;
  name: string;
  initials: string;
  role: string;
  /** Short role for team lists ("Liaison", "Drawings"). */
  short: string;
  tone: Tone;
  phone: string;
  email: string;
  allotted: number;
  done: number;
  pending: number;
  overdue: number;
};

export const staff: StaffMember[] = [
  {
    id: "rk",
    name: "Rahul Kulkarni",
    initials: "RK",
    role: "Draftsman",
    short: "Drawings",
    tone: "info",
    phone: "+91 98XXX XX201",
    email: "rahul@laxmiassociates.in",
    allotted: 7,
    done: 5,
    pending: 2,
    overdue: 1,
  },
  {
    id: "pj",
    name: "Priya Joshi",
    initials: "PJ",
    role: "Structural engineer",
    short: "Structure",
    tone: "purple",
    phone: "+91 98XXX XX202",
    email: "priya@laxmiassociates.in",
    allotted: 4,
    done: 3,
    pending: 1,
    overdue: 0,
  },
  {
    id: "ap",
    name: "Amit Pawar",
    initials: "AP",
    role: "Liaison coordinator",
    short: "Liaison",
    tone: "teal",
    phone: "+91 98XXX XX203",
    email: "amit@laxmiassociates.in",
    allotted: 5,
    done: 2,
    pending: 3,
    overdue: 2,
  },
  {
    id: "sd",
    name: "Sneha Deshmukh",
    initials: "SD",
    role: "Project architect",
    short: "Lead",
    tone: "warn",
    phone: "+91 98XXX XX204",
    email: "sneha@laxmiassociates.in",
    allotted: 4,
    done: 3,
    pending: 1,
    overdue: 0,
  },
  {
    id: "rs",
    name: "Ravi Shinde",
    initials: "RS",
    role: "Site supervisor",
    short: "Site",
    tone: "danger",
    phone: "+91 98XXX XX205",
    email: "ravi@laxmiassociates.in",
    allotted: 2,
    done: 1,
    pending: 1,
    overdue: 1,
  },
];

export function staffById(id: StaffId): StaffMember {
  return staff.find((s) => s.id === id)!;
}

export const admin = {
  name: "Naru",
  initials: "NA",
  role: "Admin",
  email: "naru@laxmiassociates.in",
  phone: "+91 98XXX XX100",
};

export const firm = {
  name: "Laxmi Associates",
  fullName: "Laxmi Associates and Consultants",
  tagline: "and Consultants",
  services: "Architects · Approvals · Feasibility",
};

/** Today in the sample data. */
export const today = {
  long: "Saturday, 26 December 2026",
  short: "26 Dec 2026",
};
