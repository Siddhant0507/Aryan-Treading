import type { Metadata } from "next";
import { Suspense } from "react";

import { PlusIcon, TeamIcon } from "@/components/icons";
import { IconTile } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Card, SectionCard, StatCard } from "@/components/kit/card";
import { PageMain } from "@/components/kit/page";
import { StaffCard } from "@/components/staff/staff-card";
import { StaffHeader } from "@/components/staff/staff-header";
import { AddStaffDialog, RestoreStaffDialog } from "@/components/staff/staff-login-dialogs";
import { BoardOptionsProvider } from "@/components/tasks/board-options";
import { getBoardOptions } from "@/lib/board";
import type { BoardOptions } from "@/lib/data/tasks";
import { getStaffMembers } from "@/lib/staff";

export const metadata: Metadata = { title: "Staff" };

function ListMessage({ children }: { children: string }) {
  return <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{children}</Card>;
}

async function StaffList({ board }: { board: Promise<BoardOptions> }) {
  const [members, { tasks: loaded }] = await Promise.all([getStaffMembers(), board]);
  if (!members) return <ListMessage>Could not load staff. Refresh the page to try again.</ListMessage>;

  const tasks = "error" in loaded ? null : loaded;
  const active = members.filter((m) => m.active);
  const removed = members.filter((m) => !m.active);
  const count = (column?: string) =>
    tasks ? tasks.filter((t) => t.who && (!column || t.column === column)).length : "–";
  return (
    <>
      {"error" in loaded && (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {loaded.error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total staff" value={active.length} />
        <StatCard label="Work allotted" value={count()} />
        <StatCard label="In progress" value={count("In progress")} valueClass="text-info" />
        <StatCard label="Completed" value={count("Done")} valueClass="text-success" />
      </div>
      {active.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-5 py-16 text-center sm:py-16">
          <IconTile className="mb-1 size-12">
            <TeamIcon size={24} />
          </IconTile>
          <h2 className="m-0 text-[21px]">No staff yet</h2>
          <p className="m-0 text-sm text-ink-muted">
            Use Add staff member to create a login for each person.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {active.map((m) => (
            <StaffCard key={m.id} member={m} tasks={tasks && tasks.filter((t) => t.who?.id === m.id)} />
          ))}
        </div>
      )}
      {removed.length > 0 && (
        <SectionCard title="Removed staff">
          <ul className="m-0 flex list-none flex-col divide-y divide-line-soft p-0">
            {removed.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <b>{m.name}</b>
                  <div className="text-[12.5px] break-words text-ink-muted">
                    {[m.designation, m.email].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <RestoreStaffDialog
                  member={m}
                  trigger={
                    <button type="button" className={buttonClass("outline", "sm")}>
                      Restore
                    </button>
                  }
                />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  );
}

/** 6.1 Staff members: real accounts, with counts from the task board. */
export default function StaffPage() {
  // Not awaited: the list and the Allot work form share it.
  const board = getBoardOptions("admin");
  return (
    <BoardOptionsProvider options={board}>
      <PageMain>
        <StaffHeader
          action={
            <AddStaffDialog
              trigger={
                <button type="button" className={buttonClass("primary")}>
                  <PlusIcon size={16} />
                  Add staff member
                </button>
              }
            />
          }
        />
        <Suspense fallback={<ListMessage>Loading staff…</ListMessage>}>
          <StaffList board={board} />
        </Suspense>
      </PageMain>
    </BoardOptionsProvider>
  );
}
