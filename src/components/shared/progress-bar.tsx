import { cn } from "@/lib/utils";

/** 8px orange bar on a grey track, with the percentage to its right. */
export function ProgressBar({
  value,
  className,
  label,
}: {
  value: number;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 flex-1 rounded-[4px] bg-track"
      >
        <div
          className="h-2 rounded-[4px] bg-brand"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm font-bold">{value}%</span>
    </div>
  );
}
