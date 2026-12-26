"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { ChecklistGroupCard } from "@/components/checklist/checklist-group";
import { UpdateStageDialog } from "@/components/approvals/project-dialogs";
import { ChecklistIcon, EyeIcon, LockIcon, PrintIcon } from "@/components/icons";
import { Pill } from "@/components/kit/badges";
import { buttonClass, chipClass, linkClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Field, Select } from "@/components/kit/form";
import { PageHeader } from "@/components/kit/page";
import { Bar } from "@/components/kit/progress";
import { ComingSoon } from "@/components/shared/coming-soon";
import { useWorkspace } from "@/components/shared/workspace";
import { authorityById } from "@/lib/data/authorities";
import {
  countDocs,
  hiddenNocs,
  lockedStages,
  moreNocs,
  stage1Groups,
  type ChecklistGroup,
  type DocStatus,
} from "@/lib/data/checklist";
import { projects, type Project } from "@/lib/data/projects";

type Filter = "all" | "pending" | "missing" | "submitted";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "missing", label: "Missing" },
  { id: "submitted", label: "Submitted" },
];

function Figure({ value, label, cls }: { value: number; label: string; cls: string }) {
  return (
    <div className="text-center">
      <div className={`font-heading text-[22px] font-bold ${cls}`}>{value}</div>
      <div className="text-xs text-ink-muted">{label}</div>
    </div>
  );
}

/** 4.1 Document checklist for one project: stage 1 with all NOCs, then the locked stages. */
export function ChecklistView({ project }: { project: Project }) {
  const router = useRouter();
  const { paths, admin } = useWorkspace();
  const [groups, setGroups] = useState<ChecklistGroup[]>(stage1Groups);
  const [hidden, setHidden] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [tipOpen, setTipOpen] = useState(true);

  const visibleGroups = groups.filter((g) => !hidden.includes(g.id));
  const all = useMemo(() => countDocs(visibleGroups.flatMap((g) => g.docs)), [visibleGroups]);
  const pct = Math.round((all.submitted / all.total) * 100);
  const authority = authorityById(project.authority).label;

  const setStatus = (groupId: string, docId: string, status: DocStatus) =>
    setGroups((gs) =>
      gs.map((g) =>
        g.id !== groupId
          ? g
          : { ...g, docs: g.docs.map((d) => (d.id === docId ? { ...d, status } : d)) },
      ),
    );
  const markAllDone = (groupId: string) =>
    setGroups((gs) =>
      gs.map((g) =>
        g.id !== groupId
          ? g
          : { ...g, docs: g.docs.map((d) => (d.status === "na" ? d : { ...d, status: "submitted" })) },
      ),
    );

  return (
    <>
      <PageHeader
        eyebrow={`${project.name} · ${authority}${admin ? "" : " · you can view, add and edit, not delete"}`}
        title="Document checklist"
        actions={
          <>
            {admin && (
            <ComingSoon feature="Restoring deleted documents">
              <button type="button" className={buttonClass("outline")}>
                <EyeIcon size={16} />
                Restore deleted (2)
              </button>
            </ComingSoon>
            )}
            <ComingSoon feature="Copying a checklist to another project">
              <button type="button" className={buttonClass("outline")}>
                <ChecklistIcon size={16} />
                Copy checklist
              </button>
            </ComingSoon>
            <Link href={paths.report(project.id)} className={buttonClass("primary")}>
              <PrintIcon size={16} />
              Export PDF
            </Link>
          </>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <Field id="dc_proj" label="Project" className="w-full sm:w-80">
          <Select
            id="dc_proj"
            options={projects.map((p) => `${p.name} · ${authorityById(p.authority).label}`)}
            value={`${project.name} · ${authority}`}
            onChange={(e) => {
              const p = projects[e.target.selectedIndex];
              router.push(paths.checklist(p.id));
            }}
          />
        </Field>
        <Field id="dc_jump" label="Jump to section" className="w-full sm:w-[260px]">
          <Select
            id="dc_jump"
            options={["Choose a section", ...visibleGroups.map((g) => g.title), "Plinth checking", "Occupancy certificate"]}
            onChange={(e) => {
              const g = visibleGroups.find((x) => x.title === e.target.value);
              const id = g ? `section-${g.id}` : e.target.value.includes("Plinth") ? "stage-2" : "stage-3";
              document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </Field>
        <div role="group" aria-label="Show documents" className="flex flex-wrap gap-2 sm:ml-auto">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={chipClass(filter === f.id)}
            >
              {f.label}
              {f.id !== "all" && ` ${all[f.id]}`}
            </button>
          ))}
        </div>
      </div>

      <Card className="flex flex-wrap items-center gap-6 px-5 py-[18px]">
        <div className="min-w-[240px] flex-1">
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <b>
              Overall · {all.submitted} of {all.total} active documents submitted
            </b>
            <span>{pct}%</span>
          </div>
          <Bar value={pct} height={8} label="Documents submitted" />
        </div>
        <Figure value={all.submitted} label="Submitted" cls="text-success" />
        <Figure value={all.pending} label="Pending" cls="text-warn" />
        <Figure value={all.missing} label="Missing" cls="text-danger" />
        <Figure value={all.na} label="N/A" cls="text-ink-faint" />
      </Card>

      {tipOpen && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3.5 rounded-[10px] border border-[#F3D9A8] bg-warn-soft px-4 py-3 text-sm text-[#6B3D06]"
        >
          <span aria-hidden="true" className="text-lg">
            💡
          </span>
          <span className="min-w-[200px] flex-1">
            Water NOC has all required documents. Mark it done in the approval track?
          </span>
          <UpdateStageDialog
            projectName={project.short}
            trigger={
              <button type="button" className={buttonClass("gold", "sm")}>
                Confirm in approval track
              </button>
            }
          />
          <button type="button" onClick={() => setTipOpen(false)} className={buttonClass("outline", "sm")}>
            Not yet
          </button>
        </div>
      )}

      <Card className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-navy font-heading text-lg font-bold text-white">
            1
          </span>
          <div className="min-w-[200px] flex-1">
            <h2 className="m-0 text-[22px]">Building permission</h2>
            <div className="text-[13px] text-ink-muted">
              Head of work. All NOCs are part of this stage. {all.submitted} of {all.total} submitted
              · {all.missing} missing · {hiddenNocs.length + hidden.length} NOCs hidden
            </div>
          </div>
          <div className="w-full sm:w-[220px]">
            <Bar value={pct} height={8} label="Stage 1 documents" />
          </div>
          <b>{pct}%</b>
        </div>

        {groups.map((g) => (
          <ChecklistGroupCard
            key={g.id}
            group={g}
            docs={filter === "all" ? g.docs : g.docs.filter((d) => d.status === filter)}
            visible={!hidden.includes(g.id)}
            projectName={project.short}
            onStatus={(docId, s) => setStatus(g.id, docId, s)}
            onAllDone={() => markAllDone(g.id)}
            onHide={() => setHidden((h) => [...h, g.id])}
          />
        ))}

        {[...groups.filter((g) => hidden.includes(g.id)), ...hiddenNocs.map((n) => ({ ...n, id: "" }))].map(
          (n) => (
            <div
              key={n.title}
              className="flex items-center gap-3 rounded-[10px] border border-dashed border-line-strong px-3.5 py-3 text-sm text-ink-faint"
            >
              <span aria-hidden="true">{n.icon}</span>
              <span className="flex-1">
                <b className="text-ink-body">{n.title}</b> · hidden, not applicable to this project
              </span>
              {n.id ? (
                <button
                  type="button"
                  className={linkClass}
                  onClick={() => setHidden((h) => h.filter((x) => x !== n.id))}
                >
                  Show
                </button>
              ) : (
                <ComingSoon feature={`Adding the ${n.title}`}>
                  <button type="button" className={linkClass}>
                    Show
                  </button>
                </ComingSoon>
              )}
            </div>
          ),
        )}

        <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
          Also available:
          {moreNocs.map((n, i) => (
            <span key={n} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">·</span>}
              <ComingSoon feature={`Adding the ${n}`}>
                <button type="button" className="font-medium text-brand-hover hover:underline">
                  {n}
                </button>
              </ComingSoon>
            </span>
          ))}
        </div>
      </Card>

      {lockedStages.map((s) => (
        <Card key={s.number} className="scroll-mt-24 bg-panel p-4 sm:p-5">
          <div id={`stage-${s.number}`} className="flex flex-wrap items-center gap-3.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-track font-heading text-lg font-bold text-ink-muted">
              {s.number}
            </span>
            <div className="min-w-[200px] flex-1">
              <h2 className="m-0 text-[22px] text-ink-body">{s.title}</h2>
              <div className="text-[13px] text-ink-muted">
                {s.unlock} · {s.docs.length} documents
              </div>
            </div>
            <Pill tone="locked">Locked</Pill>
            <ComingSoon feature={`Unlocking ${s.title} early`}>
              <button type="button" className={buttonClass("outline", "sm")}>
                <LockIcon size={16} />
                Unlock now
              </button>
            </ComingSoon>
          </div>
          <ul className="mt-3 mb-0 ml-0 p-0 pl-5 text-[13.5px] leading-[1.9] text-ink-muted sm:ml-[50px] sm:columns-2">
            {s.docs.map((d, i) => (
              <li key={d}>{i === 0 ? <b className="text-ink-body">{d}</b> : d}</li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
