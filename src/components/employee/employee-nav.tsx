"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ComingSoon } from "@/components/shared/coming-soon";
import {
  BoardIcon,
  HistoryIcon,
  HomeIcon,
  ProfileIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

export const employeeNavItems = [
  { href: "/app", label: "Home", feature: "Home", icon: HomeIcon, ready: true },
  {
    href: "/app/board",
    label: "Board",
    feature: "My board",
    icon: BoardIcon,
    ready: true,
  },
  {
    href: "/app/history",
    label: "History",
    feature: "Work history",
    icon: HistoryIcon,
    ready: true,
  },
  {
    href: "/app/profile",
    label: "Profile",
    feature: "Profile",
    icon: ProfileIcon,
    ready: true,
  },
] as const;

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => {
    if (href === "/app") return pathname === href;
    // Task detail is reached from My board, so Board stays highlighted there.
    if (href === "/app/board")
      return pathname.startsWith(href) || pathname.startsWith("/app/tasks");
    return pathname.startsWith(href);
  };
}

/** A built section is a link; one still in development opens the "in development" popup. */
function NavEntry({
  href,
  ready,
  feature,
  active,
  className,
  children,
}: {
  href: string;
  ready: boolean;
  feature: string;
  active: boolean;
  className: string;
  children: React.ReactNode;
}) {
  if (ready) {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {children}
      </Link>
    );
  }
  return (
    <ComingSoon feature={feature}>
      <button type="button" className={className}>
        {children}
      </button>
    </ComingSoon>
  );
}

/** Mobile and tablet (<1024px): bottom tab bar, as drawn in the design. */
export function EmployeeBottomNav() {
  const isActive = useIsActive();

  return (
    <nav
      aria-label="Employee"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {employeeNavItems.map(({ href, label, feature, icon: Icon, ready }) => {
        const active = isActive(href);
        return (
          <NavEntry
            key={href}
            href={href}
            ready={ready}
            feature={feature}
            active={active}
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-xs no-underline",
              active
                ? "font-semibold text-brand-hover hover:text-brand-hover"
                : "font-medium text-ink-muted hover:text-ink",
            )}
          >
            <Icon size={22} />
            {label}
          </NavEntry>
        );
      })}
    </nav>
  );
}

/** Desktop (≥1024px): the same four sections as links in the dark header. */
export function EmployeeTopLinks() {
  const isActive = useIsActive();

  return (
    <nav aria-label="Employee" className="hidden items-center gap-1 lg:flex">
      {employeeNavItems.map(({ href, label, feature, icon: Icon, ready }) => {
        const active = isActive(href);
        return (
          <NavEntry
            key={href}
            href={href}
            ready={ready}
            feature={feature}
            active={active}
            className={cn(
              "flex h-11 items-center gap-2 rounded-lg px-3.5 text-sm no-underline",
              active
                ? "bg-navy-raised font-semibold text-white hover:text-white"
                : "text-navy-text hover:bg-navy-raised/60 hover:text-white",
            )}
          >
            <Icon className={active ? "text-brand-icon" : undefined} />
            {label}
          </NavEntry>
        );
      })}
    </nav>
  );
}
