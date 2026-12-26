import type { StaffId } from "@/lib/data/staff";

/** Deadlines on the Timeline warnings page and the dashboard. */

export type WarningLevel = "critical" | "urgent" | "upcoming";

export type Warning = {
  id: string;
  title: string;
  project: string;
  deadline: string;
  who: StaffId;
  level: WarningLevel;
  /** "6 days overdue", "Due today", "3 days left". */
  when: string;
  progress: number;
  priority: "High" | "Medium";
};

export const warnings: Warning[] = [
  {
    id: "w1",
    title: "Follow up DP opinion at TP office",
    project: "Talegaon Row Houses",
    deadline: "20 Dec",
    who: "ap",
    level: "critical",
    when: "6 days overdue",
    progress: 40,
    priority: "High",
  },
  {
    id: "w2",
    title: "Pay premium FSI challan",
    project: "Hinjewadi IT Park",
    deadline: "22 Dec",
    who: "ap",
    level: "critical",
    when: "4 days overdue",
    progress: 0,
    priority: "High",
  },
  {
    id: "w3",
    title: "Site photos for plinth file",
    project: "Hinjewadi IT Park",
    deadline: "24 Dec",
    who: "rs",
    level: "critical",
    when: "2 days overdue",
    progress: 50,
    priority: "High",
  },
  {
    id: "w4",
    title: "Submit Water NOC application",
    project: "Sharma Residence",
    deadline: "26 Dec",
    who: "ap",
    level: "urgent",
    when: "Due today",
    progress: 80,
    priority: "High",
  },
  {
    id: "w5",
    title: "Revise plinth layout drawing",
    project: "Hinjewadi IT Park",
    deadline: "27 Dec",
    who: "rk",
    level: "urgent",
    when: "Due tomorrow",
    progress: 60,
    priority: "High",
  },
  {
    id: "w6",
    title: "Structural stability certificate",
    project: "Patil Bungalow",
    deadline: "29 Dec",
    who: "pj",
    level: "upcoming",
    when: "3 days left",
    progress: 40,
    priority: "Medium",
  },
  {
    id: "w7",
    title: "OC as-built drawings set",
    project: "Saswad Complex",
    deadline: "31 Dec",
    who: "sd",
    level: "upcoming",
    when: "5 days left",
    progress: 70,
    priority: "Medium",
  },
];

/** Overdue plus due in the next two days: the count on the nav badge. */
export const needsAttention = warnings.filter((w) => w.level !== "upcoming");

export const warningLevels: Record<
  WarningLevel,
  { label: string; tone: "danger" | "warn" | "info"; filter: string }
> = {
  critical: { label: "🚨 Critical", tone: "danger", filter: "Critical" },
  urgent: { label: "⚠️ Urgent", tone: "warn", filter: "Urgent" },
  upcoming: { label: "📅 Upcoming", tone: "info", filter: "Upcoming" },
};
