import { AuthorityTag } from "@/components/approvals/stage-pills";
import { CheckIcon, CommentIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { toneFill, toneText } from "@/components/kit/tone";
import { authorityById } from "@/lib/data/authorities";
import { projectById } from "@/lib/data/projects";
import { staffById } from "@/lib/data/staff";
import { taskDue, type BoardTask } from "@/lib/data/tasks";
import { priorityTone } from "@/lib/data/work";
import { cn } from "@/lib/utils";

/** What a board card shows. The board wraps it in a button and makes it draggable. */
export function TaskCardFace({ task: t, className }: { task: BoardTask; className?: string }) {
  const project = projectById(t.projectId)!;
  const member = staffById(t.who);
  const due = taskDue(t);
  return (
    <span
      className={cn(
        "block rounded-[10px] border border-l-[3px] border-line bg-white px-3.5 py-3 text-left text-ink shadow-[0_1px_2px_rgba(20,26,34,0.05)]",
        className,
      )}
      style={{ borderLeftColor: toneFill[authorityById(project.authority).tone] }}
    >
      <span
        className={cn(
          "block text-sm leading-[1.35] font-semibold",
          t.column === "Done" && "text-ink-muted line-through",
        )}
      >
        {t.title}
      </span>
      <span className="mt-1 block text-[12.5px] text-ink-muted">{project.name}</span>
      <span className="mt-2.5 flex flex-wrap gap-1.5">
        <AuthorityTag id={project.authority} />
        <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
      </span>
      <span className="mt-3 flex items-center gap-2.5 border-t border-line-soft pt-2.5 text-xs text-ink-muted">
        <Avatar initials={member.initials} tone={member.tone} size={28} />
        <span className="sr-only">{member.name}, </span>
        <span
          className={cn("text-[12.5px] font-semibold", due.tone !== "muted" && toneText[due.tone])}
        >
          {due.text}
        </span>
        <span className="ml-auto inline-flex items-center gap-1">
          <CheckIcon size={14} />
          {t.checklist.filter((c) => c.done).length}/{t.checklist.length}
          <span className="sr-only"> checklist items done</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <CommentIcon size={14} />
          {t.comments.length}
          <span className="sr-only"> comments</span>
        </span>
      </span>
    </span>
  );
}
