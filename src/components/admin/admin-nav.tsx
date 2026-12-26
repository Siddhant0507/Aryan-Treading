"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminAccountMenu } from "@/components/admin/account-menu";
import { LogoMark } from "@/components/brand/logo-mark";
import { ComingSoon } from "@/components/shared/coming-soon";
import {
  BoardIcon,
  DashboardIcon,
  EmployeesIcon,
  MoreIcon,
  ProjectsIcon,
  WorkLogsIcon,
} from "@/components/icons";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { adminUser } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/admin",
    label: "Dashboard",
    short: "Dashboard",
    icon: DashboardIcon,
    ready: true,
  },
  {
    href: "/admin/board",
    label: "Task board",
    ready: true,
    short: "Board",
    icon: BoardIcon,
  },
  {
    href: "/admin/projects",
    label: "Projects",
    ready: true,
    short: "Projects",
    icon: ProjectsIcon,
  },
  {
    href: "/admin/employees",
    label: "Employees",
    ready: true,
    short: "Employees",
    icon: EmployeesIcon,
  },
  {
    href: "/admin/work-logs",
    label: "Work logs",
    ready: true,
    short: "Work logs",
    icon: WorkLogsIcon,
  },
] as const;

function useIsActive() {
  const pathname = usePathname();
  return (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);
}

function AdminAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-avatar text-[13px] font-semibold text-white",
        className,
      )}
    >
      {adminUser.initials}
    </span>
  );
}

/** Desktop (≥1024px): dark sidebar, as drawn in the design. */
export function AdminSidebar() {
  const isActive = useIsActive();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col gap-7 bg-navy px-4 py-6 text-[#E5E7EB] lg:flex"
    >
      <div className="flex items-center gap-3 px-2">
        <LogoMark className="size-10 rounded-lg text-xl" />
        <div className="flex flex-col">
          <span className="font-heading text-[19px] font-bold tracking-[0.3px] whitespace-nowrap text-white">
            LAXMI ASSOCIATES
          </span>
          <span className="text-xs text-navy-muted">
            Steel works · Progress
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, ready }) => {
          const active = isActive(href);
          const className = cn(
            "flex items-center gap-3 rounded-lg p-3 text-left text-sm no-underline",
            active
              ? "bg-navy-raised font-semibold text-white hover:text-white"
              : "text-navy-text hover:bg-navy-raised/60 hover:text-white",
          );
          const content = (
            <>
              <Icon className={active ? "text-brand-icon" : undefined} />
              {label}
            </>
          );
          return ready ? (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={className}
            >
              {content}
            </Link>
          ) : (
            <ComingSoon key={href} feature={label}>
              <button type="button" className={className}>
                {content}
              </button>
            </ComingSoon>
          );
        })}
      </div>

      <AdminAccountMenu>
        <button
          type="button"
          aria-label="Account menu"
          className="mt-auto flex items-center gap-3 rounded-lg border-t border-navy-line p-3 text-left hover:bg-navy-raised/60 data-[state=open]:bg-navy-raised"
        >
          <AdminAvatar />
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-white">
              {adminUser.name}
            </span>
            <span className="text-xs text-navy-muted">{adminUser.role}</span>
          </span>
        </button>
      </AdminAccountMenu>
    </nav>
  );
}

/** Mobile and tablet (<1024px): dark top bar. */
export function AdminTopBar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-navy px-4 py-3 text-white lg:hidden">
      <div className="flex items-center gap-2.5">
        <LogoMark className="size-8 rounded-md text-base" />
        <span className="font-heading text-[17px] font-bold tracking-[0.3px]">
          LAXMI ASSOCIATES
        </span>
      </div>
      <AdminAccountMenu side="bottom" align="end">
        <button
          type="button"
          aria-label="Account menu"
          className="flex size-11 items-center justify-center rounded-full bg-navy-avatar text-[13px] font-semibold text-white"
        >
          {adminUser.initials}
        </button>
      </AdminAccountMenu>
    </header>
  );
}

const tabClass =
  "flex h-16 flex-col items-center justify-center gap-1 text-xs no-underline";

/** Mobile and tablet (<1024px): bottom tab bar with Dashboard, Board, Projects and More. */
export function AdminBottomNav() {
  const isActive = useIsActive();
  const tabs = navItems.slice(0, 3);
  const moreItems = navItems.slice(3);
  const moreActive = moreItems.some((item) => isActive(item.href));

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map(({ href, label, short, icon: Icon, ready }) => {
        const active = isActive(href);
        const className = cn(
          tabClass,
          active
            ? "font-semibold text-brand-hover hover:text-brand-hover"
            : "font-medium text-ink-muted hover:text-ink",
        );
        const content = (
          <>
            <Icon size={22} />
            {short}
          </>
        );
        return ready ? (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            {content}
          </Link>
        ) : (
          <ComingSoon key={href} feature={label}>
            <button type="button" className={className}>
              {content}
            </button>
          </ComingSoon>
        );
      })}

      <Sheet>
        <SheetTrigger
          className={cn(
            tabClass,
            moreActive
              ? "font-semibold text-brand-hover"
              : "font-medium text-ink-muted",
          )}
        >
          <MoreIcon size={22} />
          More
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="rounded-t-2xl pb-[calc(16px+env(safe-area-inset-bottom))]"
        >
          <SheetHeader>
            <SheetTitle className="font-heading text-xl">More</SheetTitle>
            <SheetDescription className="sr-only">
              Other admin sections
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            {moreItems.map(({ href, label, icon: Icon }) => (
              <SheetClose asChild key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-left text-[15px] font-medium text-ink no-underline hover:bg-page hover:text-ink"
                >
                  <Icon />
                  {label}
                </Link>
              </SheetClose>
            ))}
            <div className="mt-2 flex items-center gap-3 border-t border-line-soft px-3 pt-4">
              <AdminAvatar />
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{adminUser.name}</span>
                <span className="text-xs text-ink-muted">{adminUser.role}</span>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
