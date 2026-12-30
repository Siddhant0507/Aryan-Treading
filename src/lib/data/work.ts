export type WorkStatus = "Pending" | "In progress" | "Done";
export type Priority = "High" | "Medium" | "Low";

export const workStatuses: WorkStatus[] = ["Pending", "In progress", "Done"];

export const priorityTone = { High: "danger", Medium: "warn", Low: "locked" } as const;
