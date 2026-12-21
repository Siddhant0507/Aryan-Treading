import type { Metadata } from "next";

import {
  AddEmployeeDialog,
  EditEmployeeDialog,
} from "@/components/admin/dialogs";
import { FormSelect } from "@/components/admin/form-select";
import {
  AdminMain,
  Avatar,
  PageHeader,
  Pill,
  card,
  inputClass,
  primaryButton,
  thClass,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { departments, employees, people } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Employees" };

export default function EmployeesPage() {
  const active = employees.filter((e) => e.active).length;
  const inactive = employees.length - active;

  return (
    <AdminMain>
      <PageHeader
        eyebrow={`${active} active · ${inactive} inactive`}
        title="Employees"
        actions={
          <>
            <label htmlFor="employee-search" className="sr-only">
              Search employees
            </label>
            <Input
              id="employee-search"
              placeholder="Search by name or role"
              className={cn(inputClass, "sm:w-[260px]")}
            />
            <FormSelect
              ariaLabel="Department"
              options={["All departments", ...departments]}
              className="w-full sm:w-[180px]"
            />
            <AddEmployeeDialog>
              <Button className={primaryButton}>+ Add employee</Button>
            </AddEmployeeDialog>
          </>
        }
      />

      <section className={cn(card, "min-w-0 px-4 pt-2 pb-4 sm:px-6")}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr>
                <th className={thClass}>Employee</th>
                <th className={thClass}>Dept.</th>
                <th className={thClass}>Phone</th>
                <th className={thClass}>Open</th>
                <th className={thClass}>Done</th>
                <th className={thClass}>Hours (wk)</th>
                <th className={thClass}>Last log</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => {
                const p = people[e.id];
                return (
                  <tr
                    key={e.id}
                    className={cn(
                      "border-t border-line-soft",
                      !e.active && "text-ink-muted",
                    )}
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <Avatar person={e.id} size={36} />
                        <div>
                          <EditEmployeeDialog id={e.id}>
                            <button
                              type="button"
                              className="text-left font-semibold text-inherit hover:text-brand-hover"
                            >
                              {p.name}
                            </button>
                          </EditEmployeeDialog>
                          <div className="text-xs text-ink-muted">
                            {e.designation}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="pr-3 text-[13px]">{e.department}</td>
                    <td className="pr-3 text-[13px] whitespace-nowrap">
                      {e.phone}
                    </td>
                    <td className="pr-3">{e.open}</td>
                    <td className="pr-3">{e.done}</td>
                    <td className="pr-3">{e.hours}</td>
                    <td
                      className={cn(
                        "pr-3 text-[13px]",
                        e.lastLogLate && "text-danger",
                      )}
                    >
                      {e.lastLog}
                    </td>
                    <td className="pr-3">
                      <Pill status={e.active ? "active" : "inactive"} />
                    </td>
                    <td className="text-right">
                      <EditEmployeeDialog id={e.id}>
                        <Button
                          variant="outline"
                          aria-label={`Edit ${p.name}`}
                          className="h-9 rounded-lg border-line-strong bg-white px-3 text-xs font-semibold text-ink hover:bg-page hover:text-ink"
                        >
                          Edit
                        </Button>
                      </EditEmployeeDialog>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AdminMain>
  );
}
