import { cn } from "@/lib/utils";
import type { ProjectStatus, TaskStatus } from "@/lib/mock-data";

const styles = {
  in_progress: { label: "In progress", className: "bg-info-soft text-info" },
  on_hold: { label: "On hold", className: "bg-warn-soft text-warn" },
  planning: { label: "Planning", className: "bg-line-soft text-ink-chip" },
  completed: { label: "Completed", className: "bg-success-soft text-success" },
  todo: { label: "Not started", className: "bg-line-soft text-ink-chip" },
  done: { label: "Done", className: "bg-success-soft text-success" },
} satisfies Record<
  ProjectStatus | TaskStatus,
  { label: string; className: string }
>;

export function StatusPill({
  status,
  className,
}: {
  status: ProjectStatus | TaskStatus;
  className?: string;
}) {
  const s = styles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-[3px] text-xs font-semibold",
        s.className,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
