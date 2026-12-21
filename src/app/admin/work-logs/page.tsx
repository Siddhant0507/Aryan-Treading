import type { Metadata } from "next";

import { FormSelect } from "@/components/admin/form-select";
import {
  AdminMain,
  Avatar,
  PageHeader,
  StatCard,
  card,
  outlineButton,
  thClass,
} from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { getProject, people, workLogStats, workLogs } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Work logs" };

const cell = "py-3.5 pr-3 align-top";

export default function WorkLogsPage() {
  return (
    <AdminMain>
      <PageHeader
        eyebrow="What the team did, day by day"
        title="Work logs"
        actions={
          <ComingSoon feature="CSV export">
            <Button variant="outline" className={outlineButton}>
              Export CSV
            </Button>
          </ComingSoon>
        }
      />

      <div className="flex flex-wrap gap-3">
        <FormSelect
          ariaLabel="Employee"
          options={[
            "All employees",
            "Ramesh Patil",
            "Anita Desai",
            "Suresh Yadav",
            "Vikram Singh",
            "Kiran More",
          ]}
          className="w-full sm:w-[200px]"
        />
        <FormSelect
          ariaLabel="Project"
          options={["All projects", "Metro canopy", "PEB warehouse"]}
          className="w-full sm:w-[200px]"
        />
        <FormSelect
          ariaLabel="Date range"
          options={["This week (14 to 20 Dec)", "Today", "Last 30 days"]}
          className="w-full sm:w-[240px]"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {workLogStats.map((s) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            danger={s.danger}
          />
        ))}
      </div>

      <section className={cn(card, "px-4 pt-2 pb-4 sm:px-6")}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead>
              <tr>
                <th className={thClass}>Date</th>
                <th className={thClass}>Employee</th>
                <th className={thClass}>Task</th>
                <th className={thClass}>Work done</th>
                <th className={cn(thClass, "pr-0 text-right")}>Hours</th>
              </tr>
            </thead>
            <tbody>
              {workLogs.map((l, i) => (
                <tr key={i} className="border-t border-line-soft">
                  <td className={cn(cell, "text-[13px] whitespace-nowrap")}>
                    {l.date}
                  </td>
                  <td className={cell}>
                    <div className="flex items-center gap-2.5">
                      <Avatar person={l.who} />
                      <span className="font-semibold whitespace-nowrap">
                        {people[l.who].name}
                      </span>
                    </div>
                  </td>
                  <td className={cell}>
                    <div className="text-[13px] font-semibold">
                      {l.taskKey} {l.taskTitle}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {getProject(l.projectId)?.short}
                    </div>
                  </td>
                  <td className={cn(cell, "leading-normal text-ink-body")}>
                    {l.note}{" "}
                    {l.photos ? (
                      <span className="text-xs text-ink-muted">
                        · {l.photos} photos
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3.5 text-right align-top font-semibold">
                    {l.hours}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminMain>
  );
}
