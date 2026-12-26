import Link from "next/link";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo-mark";
import { BackIcon } from "@/components/icons";
import { EmployeeTopLinks } from "@/components/employee/employee-nav";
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
              LAXMI ASSOCIATES
            </span>
          </div>
          <EmployeeTopLinks />
          <Link
            href="/app/profile"
            aria-label="My profile"
            className="flex size-11 items-center justify-center rounded-full bg-navy-avatar text-[13px] font-semibold text-white no-underline hover:text-white"
          >
            {employeeUser.initials}
          </Link>
        </div>
        {children}
      </div>
    </header>
  );
}

/**
 * Compact dark bar for inner pages: back link or logo, page title, optional
 * action on the right. On desktop the section links sit in it too.
 */
export function EmployeeBar({
  title,
  backHref,
  action,
}: {
  title: string;
  backHref?: string;
  action?: ReactNode;
}) {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex min-h-[68px] max-w-6xl items-center gap-2.5 px-4 py-3 lg:px-8">
        {backHref ? (
          <Link
            href={backHref}
            aria-label="Back"
            className="-ml-2 flex size-11 items-center justify-center text-white hover:text-white"
          >
            <BackIcon />
          </Link>
        ) : (
          <LogoMark className="size-8 rounded-md text-base" />
        )}
        <h1 className="m-0 flex-1 font-heading text-[22px] font-bold">
          {title}
        </h1>
        <EmployeeTopLinks />
        {action}
      </div>
    </header>
  );
}
