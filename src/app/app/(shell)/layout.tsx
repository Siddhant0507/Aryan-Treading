import type { Metadata } from "next";

import { CurrentUserProvider } from "@/components/shared/current-user";
import { WarningCountProvider } from "@/components/shared/warning-count";
import { WorkspaceProvider } from "@/components/shared/workspace";
import { StaffSidebar, StaffTabBar } from "@/components/staff-app/staff-shell";
import { getCurrentUser } from "@/lib/current-user";
import { getWarningCount } from "@/lib/warnings";

export const metadata: Metadata = {
  title: { template: "%s · Laxmi Associates staff", default: "Laxmi Associates staff" },
};

/**
 * Staff workspace. Desktop: sidebar and the desktop screens. Phones and
 * tablets: each screen's top bar and the bottom tab bar.
 */
export default function StaffLayout({ children }: LayoutProps<"/app">) {
  return (
    <WorkspaceProvider value="staff">
      <CurrentUserProvider user={getCurrentUser()}>
        <WarningCountProvider count={getWarningCount("staff")}>
          <div className="flex min-h-svh bg-page text-ink">
            <StaffSidebar />
            <div className="flex min-w-0 flex-1 flex-col pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
              {children}
            </div>
            <StaffTabBar />
          </div>
        </WarningCountProvider>
      </CurrentUserProvider>
    </WorkspaceProvider>
  );
}
