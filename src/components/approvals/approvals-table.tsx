"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityGuideDialog } from "@/components/approvals/info-dialogs";
import { AuthorityTag, StagePills } from "@/components/approvals/stage-pills";
import { WhatsAppUpdateDialog } from "@/components/clients/client-update-dialogs";
import { InfoIcon, PrintIcon, WhatsAppIcon } from "@/components/icons";
import { chipClass, iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Input } from "@/components/kit/form";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { BarWithValue } from "@/components/kit/progress";
import { authorities, type AuthorityId } from "@/lib/data/authorities";
import { projects, type Project } from "@/lib/data/projects";
import { useWorkspace } from "@/components/shared/workspace";
import { cn } from "@/lib/utils";

type StageFilter = "bp" | "plinth" | "oc" | "hold";

/** Index of the first stage not done (3 when all are done). */
function currentStage(p: Project) {
  const i = p.stages.findIndex((s) => s !== "done");
  return i === -1 ? 3 : i;
}

const stageFilters: { id: StageFilter; label: string; match: (p: Project) => boolean }[] = [
  { id: "bp", label: "Building permission", match: (p) => currentStage(p) === 0 },
  { id: "plinth", label: "Plinth", match: (p) => currentStage(p) === 1 },
  { id: "oc", label: "OC", match: (p) => currentStage(p) === 2 },
  { id: "hold", label: "On hold", match: (p) => p.stages.includes("hold") },
];

function DocsCell({ p }: { p: Project }) {
  const allDone = p.docs.done === p.docs.total;
  return (
    <>
      <span className="text-[13px]">
        {p.docs.done} / {p.docs.total}
      </span>
      <div
        className={cn(
          "text-xs font-semibold",
          p.docs.missing > 0 ? "text-danger" : "text-success",
        )}
      >
        {allDone ? "All done" : `${p.docs.missing} missing`}
      </div>
    </>
  );
}

/** 3.1 Approvals list: filter by authority or stage, search, and quick actions per row. */
export function ApprovalsTable() {
  const { paths } = useWorkspace();
  const [authority, setAuthority] = useState<AuthorityId | null>(null);
  const [stage, setStage] = useState<StageFilter | null>(null);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const rows = projects.filter(
    (p) =>
      (!authority || p.authority === authority) &&
      (!stage || stageFilters.find((f) => f.id === stage)!.match(p)) &&
      (!q || [p.name, p.client, p.location].some((t) => t.toLowerCase().includes(q))),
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
                {["Project / client", "Authority", "Location", "Stage", "Documents", "Progress"].map(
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
                  <td className={cn(tdClass, "text-[13px]")}>{p.location}</td>
                  <td className={tdClass}>
                    <div className="min-w-[230px]">
                      <StagePills stages={p.stages} labels="short" />
                      <div className="mt-1 text-xs text-ink-muted">{p.status}</div>
                    </div>
                  </td>
                  <td className={tdClass}>
                    <DocsCell p={p} />
                  </td>
                  <td className={tdClass}>
                    <BarWithValue value={p.progress} label={`${p.name} progress`} />
                  </td>
                  <td className={tdClass}>
                    <div className="flex gap-1.5">
                      <WhatsAppUpdateDialog
                        project={p}
                        trigger={
                          <button
                            type="button"
                            aria-label={`Send WhatsApp update to ${p.client}`}
                            className={iconButtonClass("text-whatsapp")}
                          >
                            <WhatsAppIcon size={16} />
                          </button>
                        }
                      />
                      <Link
                        href={paths.report(p.id)}
                        aria-label={`Print report for ${p.name}`}
                        className={iconButtonClass()}
                      >
                        <PrintIcon size={16} />
                      </Link>
                      <AuthorityGuideDialog
                        initial={p.authority}
                        trigger={
                          <button
                            type="button"
                            aria-label={`Authority info for ${p.name}`}
                            className={iconButtonClass()}
                          >
                            <InfoIcon size={16} />
                          </button>
                        }
                      />
                    </div>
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
