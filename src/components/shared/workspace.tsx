"use client";

import { createContext, useContext, type ReactNode } from "react";

import { isAdmin, workspacePaths, type Workspace } from "@/lib/workspace";

const WorkspaceContext = createContext<Workspace>("admin");

/** Set by each layout so shared client components link and behave for that workspace. */
export function WorkspaceProvider({ value, children }: { value: Workspace; children: ReactNode }) {
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ws = useContext(WorkspaceContext);
  return { ws, paths: workspacePaths(ws), admin: isAdmin(ws) };
}
