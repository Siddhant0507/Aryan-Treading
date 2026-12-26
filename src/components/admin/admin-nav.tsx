"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AdminAccountMenu } from "@/components/admin/account-menu";
import {
  adminNav,
  adminTabHrefs,
  isNavActive,
  type NavItem,
} from "@/components/admin/nav-items";
import { BrandBlock } from "@/components/brand/brand-block";
import { MoreIcon, UpDownIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { admin } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

export function NavBadge({ count }: { count: number }) {
  return (
    <span className="ml-auto rounded-full bg-danger px-[7px] py-px text-[11.5px] font-bold text-white">
      {count}
      <span className="sr-only"> need attention</span>
    </span>
  );
}

export function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm no-underline",
        active
          ? "bg-navy-raised font-semibold text-white hover:text-white"
          : "text-navy-text hover:bg-navy-raised/60 hover:text-white",
      )}
    >
      <Icon className={active ? "text-brand-light" : undefined} />
      {item.label}
      {item.badge ? <NavBadge count={item.badge} /> : null}
    </Link>
  );
}

/** Desktop (≥1024px): dark sidebar with every section. */
export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-svh w-62 shrink-0 flex-col gap-6 overflow-y-auto bg-navy px-3.5 py-6 text-[#E5E7EB] lg:flex"
    >
      <BrandBlock className="px-2" />
      <div className="flex flex-col gap-0.5">
        {adminNav.map((item) => (
          <SidebarLink key={item.href} item={item} active={isNavActive(item, pathname)} />
        ))}
      </div>
      <AdminAccountMenu>
        <button
          type="button"
          aria-label="Account menu"
          className="mt-auto flex items-center gap-3 border-t border-navy-line p-3 text-left hover:bg-navy-raised/60 data-[state=open]:bg-navy-raised"
        >
          <Avatar initials={admin.initials} tone="navy" size={36} className="bg-navy-avatar" />
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-white">{admin.name}</span>
            <span className="text-xs text-navy-muted">{admin.role}</span>
          </span>
          <UpDownIcon size={16} className="ml-auto text-navy-muted" />
        </button>
      </AdminAccountMenu>
    </nav>
  );
}

/** Phones and tablets (<1024px): dark top bar with the brand and account menu. */
export function AdminTopBar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-navy px-4 py-3 text-white lg:hidden">
      <BrandBlock compact />
      <AdminAccountMenu side="bottom" align="end">
        <button
          type="button"
          aria-label="Account menu"
          className="flex size-11 flex-none items-center justify-center rounded-full bg-navy-avatar text-[13px] font-semibold text-white"
        >
          {admin.initials}
        </button>
      </AdminAccountMenu>
    </header>
  );
}

const tabClass =
  "relative flex h-16 flex-col items-center justify-center gap-1 text-xs no-underline";

/** Phones and tablets (<1024px): bottom tabs for the main sections, the rest under More. */
export function AdminBottomNav() {
  const pathname = usePathname();
  const tabs = adminNav.filter((i) => adminTabHrefs.includes(i.href));
  const moreItems = adminNav.filter((i) => !adminTabHrefs.includes(i.href));
  const moreActive = moreItems.some((i) => isNavActive(i, pathname));
  const moreBadge = moreItems.reduce((n, i) => n + (i.badge ?? 0), 0);

  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map((item) => {
        const active = isNavActive(item, pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              tabClass,
              active
                ? "font-semibold text-brand-hover hover:text-brand-hover"
                : "font-medium text-ink-muted hover:text-ink",
            )}
          >
            <Icon size={22} />
            {item.short}
          </Link>
        );
      })}

      <Sheet>
        <SheetTrigger
          className={cn(
            tabClass,
            moreActive ? "font-semibold text-brand-hover" : "font-medium text-ink-muted",
          )}
        >
          <MoreIcon size={22} />
          More
          {moreBadge > 0 && (
            <span className="absolute top-2 left-[calc(50%+6px)] rounded-full bg-danger px-1.5 text-[10.5px] font-bold text-white">
              {moreBadge}
            </span>
          )}
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[calc(16px+env(safe-area-inset-bottom))]"
        >
          <SheetHeader>
            <SheetTitle className="font-heading text-xl">More</SheetTitle>
            <SheetDescription className="sr-only">Other admin sections</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            {moreItems.map((item) => {
              const Icon = item.icon;
              return (
                <SheetClose asChild key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isNavActive(item, pathname) ? "page" : undefined}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-ink no-underline hover:bg-page hover:text-ink aria-[current=page]:bg-page aria-[current=page]:font-semibold"
                  >
                    <Icon />
                    {item.label}
                    {item.badge ? <NavBadge count={item.badge} /> : null}
                  </Link>
                </SheetClose>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
