import { Tag } from "@/components/kit/badges";
import type { Tone } from "@/components/kit/tone";
import { toneClass } from "@/components/kit/tone";
import { authorityById, stageNames, stageShort, type AuthorityId } from "@/lib/data/authorities";
import type { StageState } from "@/lib/data/projects";
import { cn } from "@/lib/utils";

export const stageTone: Record<StageState, Tone> = {
  done: "success",
  active: "info",
  hold: "warn",
  idle: "idle",
};

const stateLabel: Record<StageState, string> = {
  done: "done",
  active: "in progress",
  hold: "on hold",
  idle: "not started",
};

/** PCMC / PMRDA / Nagar Parishad label in its own colour. */
export function AuthorityTag({ id, className }: { id: AuthorityId; className?: string }) {
  const a = authorityById(id);
  return (
    <Tag tone={a.tone} className={className}>
      {a.label}
    </Tag>
  );
}

/** The three approval stages side by side: green done, blue current, amber on hold, grey to come. */
export function StagePills({
  stages,
  labels = "long",
  names = labels === "long" ? stageNames : stageShort,
  className,
}: {
  stages: readonly StageState[];
  labels?: "long" | "short";
  /** For projects with their own stages. */
  names?: readonly string[];
  className?: string;
}) {
  return (
    <div className={cn("flex gap-1", className)}>
      {stages.map((state, i) => (
        <div
          key={i}
          className={cn(
            "min-w-0 flex-1 truncate rounded-md px-2 text-center text-xs font-semibold",
            labels === "long" ? "py-1.5 leading-tight sm:whitespace-nowrap" : "py-[5px] whitespace-nowrap",
            toneClass[stageTone[state]],
          )}
        >
          {state === "done" && "✓ "}
          {names[i]}
          <span className="sr-only">, {stateLabel[state]}</span>
        </div>
      ))}
    </div>
  );
}
