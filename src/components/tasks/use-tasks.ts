"use client";

import { useOptimistic, useState, useTransition } from "react";

import { moveTask } from "@/app/task-actions";
import { useBoardOptions } from "@/components/tasks/board-options";
import type { BoardColumn } from "@/lib/data/tasks";

/** The saved tasks, and a way to change a task's column. Suspends while loading. */
export function useTasks() {
  const { tasks: loaded } = useBoardOptions();
  const saved = "error" in loaded ? [] : loaded;
  // A moved task changes at once, and goes back if the move can't be saved.
  const [tasks, showMove] = useOptimistic(
    saved,
    (ts, to: { id: string; column: BoardColumn }) =>
      ts.map((t) => (t.id === to.id ? { ...t, column: to.column } : t)),
  );
  const [, startMove] = useTransition();
  const [moveError, setMoveError] = useState<string | null>(null);

  const move = (id: string, column: BoardColumn) => {
    if (tasks.find((t) => t.id === id)?.column === column) return;
    setMoveError(null);
    startMove(async () => {
      showMove({ id, column });
      const result = await moveTask(id, column).catch(() => ({
        error: "Could not move the task. Please try again.",
      }));
      if ("error" in result) startMove(() => setMoveError(result.error));
    });
  };

  return { tasks, move, moveError, loadError: "error" in loaded ? loaded.error : null };
}
