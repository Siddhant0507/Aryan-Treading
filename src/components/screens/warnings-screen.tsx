import { PageHeader, PageMain } from "@/components/kit/page";
import { BoardOptionsProvider } from "@/components/tasks/board-options";
import { WarningsList } from "@/components/warnings/warnings-list";
import { getBoardOptions } from "@/lib/board";
import { getStaffMembers } from "@/lib/staff";
import type { Workspace } from "@/lib/workspace";

/** Staff phone numbers by id, for the admin's reminders. */
async function getStaffPhones(): Promise<Record<string, string>> {
  const staff = await getStaffMembers();
  return Object.fromEntries((staff ?? []).flatMap((s) => (s.phone ? [[s.id, s.phone]] : [])));
}

const noPhones = Promise.resolve({});

/** 7.1 Timeline warnings: task board deadlines that are overdue or near. Staff see them view only. */
export function WarningsScreen({ ws }: { ws: Workspace }) {
  return (
    <BoardOptionsProvider options={getBoardOptions(ws)}>
      <PageMain>
        <PageHeader
          eyebrow={
            ws === "admin" ? "Deadlines across all staff and projects" : "View only · set by the admin"
          }
          title="Timeline warnings"
        />
        <WarningsList phones={ws === "admin" ? getStaffPhones() : noPhones} />
      </PageMain>
    </BoardOptionsProvider>
  );
}
