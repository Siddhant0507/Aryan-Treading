"use client";

import { createContext, use, type ReactNode } from "react";

import type { BoardOptions } from "@/lib/data/tasks";

const BoardOptionsContext = createContext<Promise<BoardOptions> | null>(null);

/** Set by the task board pages. The promise isn't awaited, so the page doesn't wait for it. */
export function BoardOptionsProvider({
  options,
  children,
}: {
  options: Promise<BoardOptions>;
  children: ReactNode;
}) {
  return <BoardOptionsContext value={options}>{children}</BoardOptionsContext>;
}

/** Suspends while loading, so call it below a <Suspense>. */
export function useBoardOptions(): BoardOptions {
  const options = use(BoardOptionsContext);
  if (!options) throw new Error("useBoardOptions needs a BoardOptionsProvider above it");
  return use(options);
}
