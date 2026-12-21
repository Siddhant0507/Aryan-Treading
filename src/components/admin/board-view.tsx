"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import { CreateTaskDialog } from "@/components/admin/dialogs";
import {
  Avatar,
  PriorityIcon,
  ProjectTag,
  ThinProgress,
} from "@/components/admin/ui";
import {
  boardColumns,
  boardTasks,
  getProject,
  type BoardStatus,
  type BoardTask,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const cardClass =
  "flex flex-col gap-2.5 rounded-[10px] border border-line bg-white p-3.5 text-ink no-underline shadow-[0_1px_2px_rgba(17,24,39,0.05)] transition-colors hover:border-line-strong hover:text-ink";

function CardBody({ task }: { task: BoardTask }) {
  const project = getProject(task.projectId);
  return (
    <>
      {project && <ProjectTag label={project.short} tone={project.tag} />}
      <span className="text-sm leading-[1.4] font-semibold">{task.title}</span>
      {task.blocked && (
        <div className="rounded-md bg-warn-soft px-2 py-1.5 text-xs font-semibold text-warn">
          Blocked: {task.blocked}
        </div>
      )}
      {task.progress !== undefined && (
        <ThinProgress
          value={task.progress}
          showValue
          label={`${task.title} progress`}
        />
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <PriorityIcon priority={task.priority} />
          <span className="font-semibold">{task.key}</span>
          <span className={task.dueLate ? "text-danger" : undefined}>
            {task.due}
          </span>
        </div>
        <Avatar person={task.assignee} />
      </div>
    </>
  );
}

function TaskCard({
  task,
  suppressClick,
}: {
  task: BoardTask;
  /** True right after a drag, so dropping a card doesn't also open it. */
  suppressClick: () => boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.key,
  });
  return (
    <Link
      ref={setNodeRef}
      href={`/admin/tasks/${task.key}`}
      {...attributes}
      {...listeners}
      aria-roledescription="Draggable task"
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      onClick={(e) => {
        if (suppressClick()) e.preventDefault();
      }}
      className={cn(
        cardClass,
        "cursor-grab touch-manipulation select-none",
        isDragging && "opacity-40",
      )}
    >
      <CardBody task={task} />
    </Link>
  );
}

function Column({
  status,
  label,
  dot,
  note,
  tasks,
  visible,
  suppressClick,
}: {
  status: BoardStatus;
  label: "To do" | "In progress" | "Done";
  dot: string;
  note?: string;
  tasks: BoardTask[];
  visible: boolean;
  suppressClick: () => boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${status}` });
  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={cn(
        "min-h-40 min-w-0 flex-col gap-2.5 rounded-xl bg-column p-3 transition-shadow",
        visible ? "flex" : "hidden md:flex",
        isOver && "ring-2 ring-brand ring-offset-2 ring-offset-page",
      )}
    >
      <div className="flex items-center justify-between px-1 pt-1 pb-1.5">
        <div className="flex items-center gap-2">
          <span className={cn("size-2.5 rounded-full", dot)} />
          <h2 className="m-0 text-base font-bold tracking-[0.6px] uppercase">
            {label}
          </h2>
          <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ink-body">
            {tasks.length}
          </span>
        </div>
        {note && <span className="text-xs text-ink-muted">{note}</span>}
      </div>
      {tasks.map((task) => (
        <TaskCard key={task.key} task={task} suppressClick={suppressClick} />
      ))}
      <CreateTaskDialog column={label}>
        <button
          type="button"
          className="h-11 rounded-lg border border-dashed border-line-dashed bg-transparent text-[13px] font-semibold text-ink-body hover:bg-white/60"
        >
          + Add task
        </button>
      </CreateTaskDialog>
    </section>
  );
}

/** Phone column switcher. Each tab is also a drop target, so cards can move between columns. */
function ColumnTab({
  status,
  label,
  count,
  selected,
  onSelect,
}: {
  status: BoardStatus;
  label: string;
  count: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `tab:${status}` });
  return (
    <button
      ref={setNodeRef}
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        "flex h-10 items-center justify-center gap-1.5 rounded-[7px] text-[13px] transition-colors",
        selected
          ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(17,24,39,0.12)]"
          : "font-medium text-ink-muted",
        isOver && "bg-brand-soft text-brand-deep ring-2 ring-brand",
      )}
    >
      {label}
      <span className="text-xs text-ink-muted">{count}</span>
    </button>
  );
}

/**
 * Kanban board. Desktop: three columns side by side, drag cards between them.
 * Phone: one column at a time; press and hold a card, then drop it on a tab.
 * Moves are kept in the page only (no saving yet). Moving to Done sets progress to 100%.
 */
export function BoardView() {
  const [tasks, setTasks] = useState<BoardTask[]>(boardTasks);
  const [active, setActive] = useState<BoardStatus>("in_progress");
  const [dragging, setDragging] = useState<BoardTask | null>(null);
  const lastDragEnd = useRef(0);
  const suppressClick = () => Date.now() - lastDragEnd.current < 300;

  const sensors = useSensors(
    // Small movement threshold so a plain click still opens the task.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Press and hold on touch, so normal scrolling keeps working.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 6 },
    }),
    useSensor(KeyboardSensor),
  );

  function onDragStart(e: DragStartEvent) {
    setDragging(tasks.find((t) => t.key === e.active.id) ?? null);
  }

  function onDragEnd(e: DragEndEvent) {
    lastDragEnd.current = Date.now();
    setDragging(null);
    const target = e.over?.id;
    if (typeof target !== "string") return;
    const status = target.split(":")[1] as BoardStatus;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.key !== e.active.id || t.status === status) return t;
        return {
          ...t,
          status,
          progress:
            status === "done"
              ? 100
              : (t.progress ?? (status === "in_progress" ? 0 : undefined)),
          blocked: status === "done" ? undefined : t.blocked,
        };
      }),
    );
    // On phones, follow the card to the column it was dropped on.
    if (target.startsWith("tab:")) setActive(status);
  }

  const byStatus = (s: BoardStatus) => tasks.filter((t) => t.status === s);

  return (
    <DndContext
      id="task-board"
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        lastDragEnd.current = Date.now();
        setDragging(null);
      }}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "To move a task, press space or enter, use the arrow keys to pick a column, then press space or enter again. Press escape to cancel.",
        },
      }}
    >
      <div
        role="tablist"
        aria-label="Board columns"
        className="grid grid-cols-3 gap-1 rounded-[10px] bg-column p-1 md:hidden"
      >
        {boardColumns.map((col) => (
          <ColumnTab
            key={col.status}
            status={col.status}
            label={col.label}
            count={byStatus(col.status).length}
            selected={active === col.status}
            onSelect={() => setActive(col.status)}
          />
        ))}
      </div>

      <div className="md:overflow-x-auto">
        <div className="grid items-start gap-4 md:grid-cols-[repeat(3,minmax(280px,1fr))]">
          {boardColumns.map((col) => {
            const colTasks = byStatus(col.status);
            const blocked = colTasks.filter((t) => t.blocked).length;
            const note =
              col.status === "in_progress"
                ? blocked > 0
                  ? `${blocked} blocked`
                  : undefined
                : col.note;
            return (
              <Column
                key={col.status}
                status={col.status}
                label={col.label}
                dot={col.dot}
                note={note}
                tasks={colTasks}
                visible={active === col.status}
                suppressClick={suppressClick}
              />
            );
          })}
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {dragging && (
          <div
            className={cn(
              cardClass,
              "w-[min(320px,85vw)] rotate-2 cursor-grabbing shadow-[0_12px_28px_rgba(17,24,39,0.18)]",
            )}
          >
            <CardBody task={dragging} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
