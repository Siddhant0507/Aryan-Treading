"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import { DeleteClientDialog, EditClientDialog } from "@/components/clients/client-dialogs";
import {
  EmailUpdateDialog,
  WhatsAppUpdateDialog,
} from "@/components/clients/client-update-dialogs";
import { EditIcon, MailIcon, PrintIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClass, chipClass, iconButtonClass } from "@/components/kit/buttons";
import { authorities, type AuthorityId } from "@/lib/data/authorities";
import { clients } from "@/lib/data/clients";
import { projectById } from "@/lib/data/projects";
import { useWorkspace } from "@/components/shared/workspace";
import { cn } from "@/lib/utils";

type Filter = "all" | "due" | AuthorityId;

/** 5.1 Client cards with authority and "due for update" filters. */
export function ClientsGrid() {
  const { paths, admin } = useWorkspace();
  const [filter, setFilter] = useState<Filter>("all");
  const chips: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: clients.length },
    ...authorities.map((a) => ({
      id: a.id as Filter,
      label: a.label,
      count: clients.filter((c) => projectById(c.projectId)!.authority === a.id).length,
    })),
    { id: "due", label: "Due for update", count: clients.filter((c) => c.due).length },
  ];
  const shown = clients.filter((c) => {
    if (filter === "all") return true;
    if (filter === "due") return c.due;
    return projectById(c.projectId)!.authority === filter;
  });

  return (
    <>
      <div role="group" aria-label="Filter clients" className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={chipClass(filter === c.id)}
          >
            {c.label} {c.count}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => {
          const p = projectById(c.projectId)!;
          return (
            <article
              key={c.projectId}
              className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-[18px]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-base font-bold">{c.name}</div>
                  <Link href={paths.project(p.id)} className="text-[13.5px] text-ink-body">
                    {p.name}
                  </Link>
                </div>
                <AuthorityTag id={p.authority} />
              </div>
              <div className="text-[13px] leading-[1.7] text-ink-muted">
                {c.phone}
                <br />
                <span className="break-all">{c.email}</span>
                <br />
                {c.area} · stages approved {c.stagesApproved} of 3
              </div>
              <div className={cn("text-[12.5px]", c.due ? "font-semibold text-warn" : "text-ink-faint")}>
                Last update: {c.lastUpdate}
                {c.due && " · due for an update"}
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <WhatsAppUpdateDialog
                  project={p}
                  trigger={
                    <button type="button" className={buttonClass("whatsapp", "sm")}>
                      <WhatsAppIcon size={15} />
                      WhatsApp
                    </button>
                  }
                />
                <EmailUpdateDialog
                  project={p}
                  trigger={
                    <button type="button" className={buttonClass("outline", "sm")}>
                      <MailIcon size={15} />
                      Email
                    </button>
                  }
                />
                <Link href={paths.report(p.id)} className={buttonClass("outline", "sm")}>
                  <PrintIcon size={15} />
                  Report
                </Link>
                <span className="ml-auto flex gap-1">
                  <EditClientDialog
                    project={p}
                    trigger={
                      <button type="button" aria-label={`Edit ${c.name}`} className={iconButtonClass()}>
                        <EditIcon size={16} />
                      </button>
                    }
                  />
                  {admin && (
                    <DeleteClientDialog
                      project={p}
                      trigger={
                        <button
                          type="button"
                          aria-label={`Delete ${c.name}`}
                          className={iconButtonClass("hover:text-danger")}
                        >
                          <TrashIcon size={16} />
                        </button>
                      }
                    />
                  )}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
