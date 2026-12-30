"use client";

import { Suspense, useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { PlusIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { Dropdown } from "@/components/kit/dropdown";
import { useCurrentUser } from "@/components/shared/current-user";
import { useWorkspace } from "@/components/shared/workspace";
import { useBoardOptions } from "@/components/tasks/board-options";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { TaskCardFace } from "@/components/tasks/task-card";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { useTasks } from "@/components/tasks/use-tasks";
import { authorities } from "@/lib/data/authorities";
import { boardColumns, isOverdue, type BoardColumn, type BoardTask } from "@/lib/data/tasks";
import { initials } from "@/lib/initials";
import { cn } from "@/lib/utils";

/** Filter value for "All staff", "All projects" and "All authorities". */
const all = "all";

const dotClass: Record<BoardColumn, string> = {
  "To do": "bg-ink-faint",
  "In progress": "bg-info",
  Done: "bg-success",
};

/** One card: click to open, drag to move. Staff can't move other people's cards. */
function BoardCard({
  task,
  locked,
  onOpen,
}: {
  task: BoardTask;
  locked: boolean;
  onOpen: () => void;
}) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id, disabled: locked });
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onOpen}
      {...listeners}
      className={cn(
        "block w-full rounded-[10px] outline-none select-none focus-visible:ring-2 focus-visible:ring-brand/50",
        locked ? "opacity-[0.62] hover:opacity-100 focus-visible:opacity-100" : "cursor-grab",
        isDragging && "opacity-40",
      )}
    >
      <TaskCardFace task={task} />
    </button>
  );
}

function Column({
  name,
  tasks,
  lockedFor,
  onOpen,
}: {
  name: BoardColumn;
  tasks: BoardTask[];
  lockedFor: (t: BoardTask) => boolean;
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: name });
  return (
    <section
      ref={setNodeRef}
      aria-label={name}
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-xl bg-[#ECE9E3] p-3.5",
        isOver && "outline-2 outline-brand",
      )}
    >
      <div className="flex items-center gap-2 px-0.5 pt-0.5 pb-1">
        <span aria-hidden="true" className={cn("size-2.5 rounded-full", dotClass[name])} />
        <h2 className="m-0 font-sans text-sm font-bold tracking-[0.5px] text-ink-body uppercase">
          {name}
        </h2>
        <span className="rounded-full bg-white px-2 py-px text-[12.5px] font-bold text-ink-body">
          {tasks.length}
        </span>
      </div>
      {tasks.map((t) => (
        <BoardCard key={t.id} task={t} locked={lockedFor(t)} onOpen={() => onOpen(t.id)} />
      ))}
      {tasks.length === 0 && (
        <p className="m-0 py-4 text-center text-[13px] text-ink-muted">No tasks</p>
      )}
      {name !== "Done" && (
        <NewTaskDialog
          column={name}
          trigger={
            <button
              type="button"
              className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-line-strong text-[13px] font-semibold text-ink-muted outline-none hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <PlusIcon size={15} />
              Add task
            </button>
          }
        />
      )}
    </section>
  );
}

/** 6.5 / 9.3 The shared board: filters and three columns of cards. */
export function TaskBoard() {
  return (
    <Suspense fallback={<p className="m-0 text-sm text-ink-muted">Loading the board…</p>}>
      <Board />
    </Suspense>
  );
}

function Board() {
  const { admin } = useWorkspace();
  const { id: myId } = useCurrentUser();
  const options = useBoardOptions();
  const staff = options.staff ?? [];
  const projects = options.projects ?? [];
  const notLoaded = [!options.staff && "staff", !options.projects && "projects"].filter(Boolean);
  const { tasks, move, moveError, loadError } = useTasks();
  const [who, setWho] = useState(all);
  const [onlyMine, setOnlyMine] = useState(false);
  const [proj, setProj] = useState(all);
  const [authority, setAuthority] = useState(all);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  // A short press starts a touch drag, so swiping still scrolls the page.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  /** Staff can change only their own cards. */
  const isMyTask = (t: BoardTask) => t.who?.id === myId;
  const shown = tasks.filter(
    (t) =>
      (who === all || t.who?.id === who) &&
      (!onlyMine || isMyTask(t)) &&
      (proj === all || t.project.id === proj) &&
      (authority === all || t.project.authority === authority),
  );
  const lockedFor = (t: BoardTask) => !admin && !isMyTask(t);
  const open = tasks.find((t) => t.id === openId);
  const dragged = tasks.find((t) => t.id === dragId);

  return (
    <>
      {notLoaded.length > 0 && (
        <p role="alert" className="m-0 text-sm text-danger">
          Could not load {notLoaded.join(" and ")}. Refresh the page to try again.
        </p>
      )}
      {[loadError, moveError].map(
        (message) =>
          message && (
            <p key={message} role="alert" className="m-0 text-sm font-medium text-danger">
              {message}
            </p>
          ),
      )}
      <div className="flex flex-wrap items-center gap-3">
        {admin ? (
          <>
            {staff.length > 0 && (
              <div role="group" aria-label="Filter by staff" className="flex pl-1.5">
                {staff.map((s) => {
                  const on = who === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      title={s.name}
                      aria-label={s.name}
                      aria-pressed={on}
                      onClick={() => setWho(on ? all : s.id)}
                      className={cn(
                        "-ml-1.5 inline-flex rounded-full border-2 border-page outline-none hover:z-10 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand/50",
                        on && "z-10 border-brand",
                      )}
                    >
                      <Avatar initials={initials(s.name)} tone="info" />
                    </button>
                  );
                })}
              </div>
            )}
            <Dropdown
              aria-label="Staff"
              className="h-10 w-full sm:w-[180px]"
              options={[
                { value: all, label: "All staff" },
                ...staff.map((s) => ({ value: s.id, label: s.name })),
              ]}
              value={who}
              onChange={setWho}
            />
          </>
        ) : (
          <div role="group" aria-label="Show" className="flex gap-1 rounded-[10px] bg-[#E8E4DC] p-1">
            {[
              { label: "Whole team", mine: false },
              { label: `Only mine · ${tasks.filter(isMyTask).length}`, mine: true },
            ].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={onlyMine === o.mine}
                onClick={() => setOnlyMine(o.mine)}
                className={cn(
                  "h-[34px] rounded-[7px] px-3.5 text-[13px] font-semibold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
                  onlyMine === o.mine
                    ? "bg-white text-ink shadow-[0_1px_3px_rgba(20,26,34,0.15)]"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
        <Dropdown
          aria-label="Project"
          className="h-10 w-full sm:w-[230px]"
          options={[
            { value: all, label: "All projects" },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
          value={proj}
          onChange={setProj}
        />
        <Dropdown
          aria-label="Authority"
          className="h-10 w-full sm:w-[170px]"
          options={[
            { value: all, label: "All authorities" },
            ...authorities.map((a) => ({ value: a.id, label: a.label })),
          ]}
          value={authority}
          onChange={setAuthority}
        />
        <span className="text-[13px] text-ink-muted sm:ml-auto">
          {admin
            ? `${shown.length} ${shown.length === 1 ? "task" : "tasks"} · ${shown.filter(isOverdue).length} overdue`
            : "Your cards are bright. Others are view only."}
        </span>
      </div>

      <DndContext
        id="task-board"
        sensors={sensors}
        onDragStart={(e) => setDragId(String(e.active.id))}
        onDragCancel={() => setDragId(null)}
        onDragEnd={(e) => {
          setDragId(null);
          if (e.over) move(String(e.active.id), e.over.id as BoardColumn);
        }}
      >
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
          {boardColumns.map((c) => (
            <Column
              key={c}
              name={c}
              tasks={shown.filter((t) => t.column === c)}
              lockedFor={lockedFor}
              onOpen={setOpenId}
            />
          ))}
        </div>
        <DragOverlay>
          {dragged && (
            <TaskCardFace task={dragged} className="cursor-grabbing shadow-[0_12px_24px_rgba(20,26,34,0.2)]" />
          )}
        </DragOverlay>
      </DndContext>

      <p className="m-0 text-[13px] text-ink-muted">
        Drag a card to another column to change its status. Admin and staff share this board;
        others see your changes when they open or refresh it.
      </p>

      {open && (
        <TaskDialog
          key={open.id}
          task={open}
          readOnly={lockedFor(open)}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
