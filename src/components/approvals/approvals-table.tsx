"use client";

import Link from "next/link";
import { useState } from "react";

import { ProjectMenu } from "@/components/approvals/project-menu";
import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { BuildingIcon } from "@/components/icons";
import { IconTile } from "@/components/kit/badges";
import { chipClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Input } from "@/components/kit/form";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { authorities, type AuthorityId } from "@/lib/data/authorities";
import { currentStage, projectStatuses, stageStates } from "@/lib/project-options";
import type { SavedProject } from "@/lib/projects";
import { useWorkspace } from "@/components/shared/workspace";
import { cn } from "@/lib/utils";

type StageFilter = "bp" | "plinth" | "oc" | "hold";

const stageFilters: { id: StageFilter; label: string; match: (p: SavedProject) => boolean }[] = [
  { id: "bp", label: "Building permission", match: (p) => currentStage(p.stages)?.key === "bp" },
  { id: "plinth", label: "Plinth", match: (p) => currentStage(p.stages)?.key === "plinth" },
  { id: "oc", label: "OC", match: (p) => currentStage(p.stages)?.key === "oc" },
  { id: "hold", label: "On hold", match: (p) => p.status === "hold" },
];

/** 3.1 Projects list: filter by authority or stage, search, and a ⋮ menu per row. */
export function ApprovalsTable({ projects }: { projects: SavedProject[] }) {
  const { paths } = useWorkspace();
  const [authority, setAuthority] = useState<AuthorityId | null>(null);
  const [stage, setStage] = useState<StageFilter | null>(null);
  const [query, setQuery] = useState("");

  if (projects.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 px-5 py-16 text-center sm:py-16">
        <IconTile className="mb-1 size-12">
          <BuildingIcon size={24} />
        </IconTile>
        <h2 className="m-0 text-[21px]">No data available</h2>
        <p className="m-0 text-sm text-ink-muted">Projects will show here once they are added.</p>
      </Card>
    );
  }

  const q = query.trim().toLowerCase();
  const rows = projects.filter(
    (p) =>
      (!authority || p.authority === authority) &&
      (!stage || stageFilters.find((f) => f.id === stage)!.match(p)) &&
      (!q || [p.name, p.client, p.location, p.surveyNo].some((t) => t?.toLowerCase().includes(q))),
  );

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          <button
            type="button"
            aria-pressed={!authority && !stage}
            className={chipClass(!authority && !stage)}
            onClick={() => {
              setAuthority(null);
              setStage(null);
            }}
          >
            All {projects.length}
          </button>
          {authorities.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={authority === a.id}
              className={chipClass(authority === a.id)}
              onClick={() => setAuthority(authority === a.id ? null : a.id)}
            >
              {a.label} {projects.filter((p) => p.authority === a.id).length}
            </button>
          ))}
          <span className="hidden w-3 sm:block" aria-hidden="true" />
          {stageFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={stage === f.id}
              className={chipClass(stage === f.id)}
              onClick={() => setStage(stage === f.id ? null : f.id)}
            >
              {f.label} {projects.filter(f.match).length}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="Search projects"
          placeholder="Search project, client or survey no."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full sm:w-[300px]"
        />
      </div>

      <Card className="px-5 py-5 sm:px-6">
        <TableScroll>
          <table className="w-full min-w-[960px] border-collapse">
            <thead>
              <tr>
                {["Project / client", "Authority", "Location", "Stage", "Project lead", "Completion"].map(
                  (h) => (
                    <th key={h} className={thClass}>
                      {h}
                    </th>
                  ),
                )}
                <th className={thClass}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className={tdClass}>
                    <Link
                      href={paths.project(p.id)}
                      className="font-semibold text-ink no-underline hover:text-ink hover:underline"
                    >
                      {p.name}
                    </Link>
                    <div className="text-[12.5px] text-ink-muted">{p.client}</div>
                  </td>
                  <td className={tdClass}>
                    <AuthorityTag id={p.authority} />
                  </td>
                  <td className={cn(tdClass, "text-[13px]")}>
                    {[p.location, p.surveyNo].filter(Boolean).join(" · ") || "–"}
                  </td>
                  <td className={tdClass}>
                    <div className="min-w-[230px]">
                      <StagePills
                        stages={stageStates(p).map((s) => s.state)}
                        names={stageStates(p).map((s) => s.short)}
                        labels="short"
                      />
                      {p.status !== "active" && (
                        <div className="mt-1 text-xs text-ink-muted">
                          {projectStatuses.find((s) => s.value === p.status)!.label}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={cn(tdClass, "text-[13px]")}>{p.lead ?? "–"}</td>
                  <td className={cn(tdClass, "text-[13px]")}>{p.completion ?? "–"}</td>
                  <td className={tdClass}>
                    <ProjectMenu project={p} place="list" />
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-ink-muted">
                    No projects match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </TableScroll>
      </Card>
    </>
  );
}
