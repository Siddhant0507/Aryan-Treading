import type { ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo-mark";
import { EmployeeTopLinks } from "@/components/employee/employee-nav";
import { ComingSoon } from "@/components/shared/coming-soon";
import { employeeUser } from "@/lib/mock-data";

/** Dark employee header: logo, account button (and nav links on desktop), then the page's own content. */
export function EmployeeHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-5 pb-6 lg:px-8 lg:pt-6 lg:pb-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8 rounded-md text-base" />
            <span className="font-heading text-[17px] font-bold tracking-[0.3px]">
              ARYAN TREADINGS
            </span>
          </div>
          <EmployeeTopLinks />
          <ComingSoon feature="Account menu">
            <button
              type="button"
              aria-label="Account menu"
              className="flex size-11 items-center justify-center rounded-full bg-navy-avatar text-[13px] font-semibold text-white"
            >
              {employeeUser.initials}
            </button>
          </ComingSoon>
        </div>
        {children}
      </div>
    </header>
  );
}
