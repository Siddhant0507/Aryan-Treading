import type { Metadata } from "next";
import Link from "next/link";

import { NewProjectDialog } from "@/components/admin/dialogs";
import {
  AdminMain,
  PageHeader,
  Pill,
  StatCard,
  card,
  chipClass,
  inputClass,
  primaryButton,
  thClass,
} from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { projectCounts, projects } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Projects" };

const filters = [
  { label: "All", count: projectCounts.all, selected: true },
  { label: "In progress", count: projectCounts.in_progress },
  { label: "Planning", count: projectCounts.planning },
  { label: "On hold", count: projectCounts.on_hold },
  { label: "Completed", count: projectCounts.completed },
];

export default function ProjectsPage() {
  return (
    <AdminMain>
      <PageHeader
        eyebrow="6 projects · 2 metro contracts"
        title="Projects"
        actions={
          <NewProjectDialog>
            <Button className={primaryButton}>+ New project</Button>
          </NewProjectDialog>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Status filter"
          className="flex flex-wrap gap-2"
        >
          {filters.map((f) => (
            <ComingSoon key={f.label} feature="Status filters">
              <button
                type="button"
                aria-pressed={!!f.selected}
                className={chipClass(!!f.selected)}
              >
                {f.label} {f.count}
              </button>
            </ComingSoon>
          ))}
        </div>
        <label htmlFor="project-search" className="sr-only">
          Search projects
        </label>
        <Input
          id="project-search"
          placeholder="Search by project or customer"
          className={cn(inputClass, "lg:ml-auto lg:w-[280px]")}
        />
      </div>

      <section className={cn(card, "px-4 pt-2 pb-4 sm:px-6")}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr>
                <th className={thClass}>Project / customer</th>
                <th className={thClass}>Type</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Progress</th>
                <th className={thClass}>Due</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-t border-line-soft">
                  <td className="py-3.5 pr-3">
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="font-semibold text-ink no-underline hover:text-brand-hover"
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs text-ink-muted">{p.customer}</div>
                  </td>
                  <td className="pr-3 text-[13px] text-ink-body">{p.type}</td>
                  <td className="pr-3">
                    <Pill status={p.status} />
                  </td>
                  <td className="pr-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        role="progressbar"
                        aria-label={`${p.name} progress`}
                        aria-valuenow={p.progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 w-[120px] rounded-[4px] bg-track"
                      >
                        <div
                          className={cn(
                            "h-2 rounded-[4px]",
                            p.progress === 100
                              ? "bg-success-strong"
                              : "bg-brand",
                          )}
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                      <span className="text-[13px] font-semibold">
                        {p.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="text-[13px]">{p.due}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Contract value in progress" value="[₹ TOTAL]" />
        <StatCard label="Steel in fabrication" value="386 t" />
      </div>
    </AdminMain>
  );
}
