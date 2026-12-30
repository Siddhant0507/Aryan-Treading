import type { BoardTask } from "@/lib/data/tasks";

/** How close a task's deadline is, for the Timeline warnings page and the number in the menu. */
export type WarningLevel = "critical" | "urgent" | "upcoming";

/** A deadline this many days away, or fewer, is urgent. */
export const urgentDays = 3;
const upcomingDays = 7;

/** Null for finished tasks and deadlines more than a week away. */
export function warningLevel(t: BoardTask): WarningLevel | null {
  if (t.column === "Done" || t.daysLeft > upcomingDays) return null;
  if (t.daysLeft < 0) return "critical";
  return t.daysLeft <= urgentDays ? "urgent" : "upcoming";
}

export const warningLevels: Record<
  WarningLevel,
  { label: string; tone: "danger" | "warn" | "info"; filter: string; stat: string }
> = {
  critical: { label: "🚨 Critical", tone: "danger", filter: "Critical", stat: "Critical · overdue" },
  urgent: {
    label: "⚠️ Urgent",
    tone: "warn",
    filter: "Urgent",
    stat: `Urgent · within ${urgentDays} days`,
  },
  upcoming: {
    label: "📅 Upcoming",
    tone: "info",
    filter: "Upcoming",
    stat: `Upcoming · ${urgentDays + 1} to ${upcomingDays} days`,
  },
};
