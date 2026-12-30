"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import {
  DeleteFeeDialog,
  SavedFeeDialog,
  type FeeProjects,
} from "@/components/fees/saved-fee-dialogs";
import { EditIcon, RupeeIcon, TrashIcon } from "@/components/icons";
import { IconTile, Pill } from "@/components/kit/badges";
import { buttonClass, chipClass, iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { feeStatusTone, type FeeStatus } from "@/lib/data/fees";
import type { SavedFee } from "@/lib/fees";
import { formatRupees } from "@/lib/money";

type Filter = "All" | FeeStatus;
const filters: Filter[] = ["All", "Pending", "Overdue", "Paid"];
const outlined = "border border-line bg-white";

function feeText(projectName: string, list: SavedFee[]) {
  const rows = list.map((f) =>
    [
      `${f.name}: ${formatRupees(f.amount)}`,
      f.status,
      f.receipt,
      f.paidOn ? `paid ${f.paidOn}` : `due ${f.due}`,
    ]
      .filter(Boolean)
      .join(" · "),
  );
  return `${projectName} · fees\n\n${rows.join("\n")}`;
}

function ExportButton({ projectName, list }: { projectName: string; list: SavedFee[] }) {
  const text = feeText(projectName, list);
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <button
      type="button"
      className={buttonClass("outline", "sm")}
      onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(text))}
    >
      {copied === text ? "Copied" : "Copy as text"}
    </button>
  );
}

/** 9.1 Status filter and one fee table per project. */
export function FeesBoard({ fees, projects }: { fees: SavedFee[]; projects: FeeProjects }) {
  const [filter, setFilter] = useState<Filter>("All");

  if (fees.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 px-5 py-16 text-center sm:py-16">
        <IconTile className="mb-1 size-12">
          <RupeeIcon size={24} />
        </IconTile>
        <h2 className="m-0 text-[21px]">No fees yet</h2>
        <p className="m-0 text-sm text-ink-muted">
          Use Add fee to record a government fee or challan for a project.
        </p>
      </Card>
    );
  }

  const matching = (f: Filter) => fees.filter((x) => f === "All" || x.status === f);
  const shown = matching(filter);
  const shownProjects = [...new Map(shown.map((f) => [f.project.id, f.project])).values()].sort(
    (a, b) => a.name.localeCompare(b.name),
  );

  return (
    <>
      <div role="group" aria-label="Filter fees" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={chipClass(filter === f)}
          >
            {f} {matching(f).length}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="m-0 py-10 text-center text-sm text-ink-muted">
          No {filter.toLowerCase()} fees.
        </p>
      )}

      {shownProjects.map((p) => {
        const list = shown.filter((f) => f.project.id === p.id);
        return (
          <section key={p.id} className="rounded-xl border border-line bg-white p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 min-w-0 text-[21px] break-words">
                <Link
                  href={`/admin/projects/${p.id}`}
                  className="text-ink no-underline hover:text-ink hover:underline"
                >
                  {p.name}
                </Link>
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <AuthorityTag id={p.authority} />
                <ExportButton projectName={p.name} list={list} />
              </div>
            </div>
            <TableScroll>
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr>
                    {["Fee", "Amount", "Due", "Paid on", "Receipt / challan", "Status"].map((h) => (
                      <th key={h} className={thClass}>
                        {h}
                      </th>
                    ))}
                    <th className={thClass}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((f) => (
                    <tr key={f.id}>
                      <td className={tdClass}>
                        <b>{f.name}</b>
                        {f.note && (
                          <div className="max-w-[280px] text-[12.5px] break-words whitespace-pre-line text-ink-muted">
                            {f.note}
                          </div>
                        )}
                      </td>
                      <td className={tdClass}>{formatRupees(f.amount)}</td>
                      <td className={tdClass}>{f.due}</td>
                      <td className={tdClass}>{f.paidOn ?? "–"}</td>
                      <td className={tdClass}>{f.receipt ?? "–"}</td>
                      <td className={tdClass}>
                        <Pill tone={feeStatusTone[f.status]}>{f.status}</Pill>
                      </td>
                      <td className={tdClass}>
                        <div className="flex gap-1.5">
                          <SavedFeeDialog
                            fee={f}
                            projects={projects}
                            trigger={
                              <button
                                type="button"
                                aria-label={`Edit ${f.name}`}
                                className={iconButtonClass(outlined)}
                              >
                                <EditIcon size={16} />
                              </button>
                            }
                          />
                          <DeleteFeeDialog
                            fee={f}
                            trigger={
                              <button
                                type="button"
                                aria-label={`Delete ${f.name}`}
                                className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
                              >
                                <TrashIcon size={16} />
                              </button>
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
          </section>
        );
      })}
    </>
  );
}
