import { PageHeader, PageMain } from "@/components/kit/page";
import { WarningsList } from "@/components/warnings/warnings-list";
import type { Workspace } from "@/lib/workspace";

/** 7.1 Timeline warnings. Staff see them view only. */
export function WarningsScreen({ ws }: { ws: Workspace }) {
  return (
    <PageMain>
      <PageHeader
        eyebrow={ws === "admin" ? "Deadlines across all staff and projects" : "View only · set by the admin"}
        title="Timeline warnings"
      />
      <WarningsList />
    </PageMain>
  );
}
