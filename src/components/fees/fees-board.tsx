"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import { FeeDialog } from "@/components/fees/add-fee-dialog";
import { EditIcon, PrintIcon, TrashIcon } from "@/components/icons";
import { Pill } from "@/components/kit/badges";
import { buttonClass, chipClass, iconButtonClass } from "@/components/kit/buttons";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { FormDialog } from "@/components/shared/form-dialog";
import { feeStatusTone, fees, type Fee, type FeeStatus } from "@/lib/data/fees";
import { projectById } from "@/lib/data/projects";

type Filter = "All" | FeeStatus;
const filters: Filter[] = ["All", "Pending", "Overdue", "Paid"];
const outlined = "border border-line bg-white";

function feeText(projectName: string, list: Fee[]) {
  const rows = list.map(
    (f) =>
      `${f.name}: ${f.amount} · ${f.status}${f.receipt ? ` · ${f.receipt}` : ""}${f.status === "Paid" ? "" : ` · due ${f.due}`}`,
  );
  return `${projectName} · fees\n\n${rows.join("\n")}`;
}

function ExportButton({ projectName, list }: { projectName: string; list: Fee[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={buttonClass("outline", "sm")}
      onClick={() =>
        void navigator.clipboard?.writeText(feeText(projectName, list)).then(() => setCopied(true))
      }
    >
      {copied ? "Copied" : "Export text"}
    </button>
  );
}

/** 9.1 Status filter and one fee table per project. */
export function FeesBoard() {
  const [filter, setFilter] = useState<Filter>("All");
  const projectIds = [...new Set(fees.map((f) => f.projectId))];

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
            {f}
          </button>
        ))}
      </div>

      {projectIds.map((pid) => {
        const p = projectById(pid)!;
        const list = fees.filter((f) => f.projectId === pid && (filter === "All" || f.status === filter));
        if (list.length === 0) return null;
        return (
          <section key={pid} className="rounded-xl border border-line bg-white p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 text-[21px]">{p.name}</h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <AuthorityTag id={p.authority} />
                <Link href={`/admin/approvals/${p.id}/report`} className={buttonClass("outline", "sm")}>
                  <PrintIcon size={15} />
                  PDF
                </Link>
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
                      </td>
                      <td className={tdClass}>{f.amount}</td>
                      <td className={tdClass}>{f.due}</td>
                      <td className={tdClass}>{f.paidOn ?? "—"}</td>
                      <td className={tdClass}>{f.receipt ?? "—"}</td>
                      <td className={tdClass}>
                        <Pill tone={feeStatusTone[f.status]}>{f.status}</Pill>
                      </td>
                      <td className={tdClass}>
                        <div className="flex gap-1.5">
                          <FeeDialog
                            fee={f}
                            trigger={
                              <button type="button" aria-label={`Edit ${f.name}`} className={iconButtonClass(outlined)}>
                                <EditIcon size={16} />
                              </button>
                            }
                          />
                          <FormDialog
                            trigger={
                              <button
                                type="button"
                                aria-label={`Delete ${f.name}`}
                                className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
                              >
                                <TrashIcon size={16} />
                              </button>
                            }
                            title="Delete this fee?"
                            width={480}
                            confirmLabel="Delete fee"
                            confirmFeature="Deleting fees"
                            confirmVariant="danger"
                          >
                            <p className="m-0 text-sm leading-[1.55] text-ink-body">
                              {f.name} ({f.amount}) will be removed from {p.name}.
                            </p>
                          </FormDialog>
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
