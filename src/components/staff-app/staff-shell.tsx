"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { NavBadge, SidebarLink } from "@/components/admin/admin-nav";
import { isNavActive } from "@/components/admin/nav-items";
import { BrandBlock } from "@/components/brand/brand-block";
import { LogoMark } from "@/components/brand/logo-mark";
import { BackIcon, ListIcon, MoreIcon, PinIcon, UpDownIcon, UserIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { StaffAccountMenu } from "@/components/staff-app/staff-account-menu";
import { staffNav } from "@/components/staff-app/staff-nav-items";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { me } from "@/lib/data/my-work";
import { staffById } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

/** Desktop (≥1024px): dark sidebar with the staff sections and the account menu. */
export function StaffSidebar() {
  const path = usePathname();
  const m = staffById(me.staffId);
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-svh w-62 shrink-0 flex-col gap-6 overflow-y-auto bg-navy px-3.5 py-6 text-[#E5E7EB] lg:flex"
    >
      <BrandBlock className="px-2" tagline="Staff workspace" />
      <div className="flex flex-col gap-0.5">
        {staffNav.map((item) => (
          <SidebarLink key={item.href} item={item} active={isNavActive(item, path)} />
        ))}
      </div>
      <p className="mx-2 my-0 rounded-lg bg-[#243446] px-3 py-2.5 text-xs leading-normal text-navy-muted">
        Fees, Feasibility, Staff and Access control are admin only.
      </p>
      <StaffAccountMenu>
        <button
          type="button"
          aria-label="Account menu"
          className="mt-auto flex items-center gap-3 border-t border-navy-line p-3 text-left hover:bg-navy-raised/60 data-[state=open]:bg-navy-raised"
        >
          <Avatar initials={m.initials} tone={m.tone} size={36} />
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-white">{m.name}</span>
            <span className="text-xs text-navy-muted">{m.role}</span>
          </span>
          <UpDownIcon size={16} className="ml-auto text-navy-muted" />
        </button>
      </StaffAccountMenu>
    </nav>
  );
}

/** Phones and tablets: navy bar with the logo (or a Back button) and the screen title. */
export function StaffTopBar({
  title,
  backHref,
  desktopTitle = false,
}: {
  title: string;
  backHref?: string;
  /** Also show the title as a page heading on desktop (for phone-first screens). */
  desktopTitle?: boolean;
}) {
  return (
    <>
    <header className="sticky top-0 z-10 flex min-h-[68px] items-center gap-2.5 bg-navy px-4 py-3 text-white lg:hidden">
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Back"
          className="-ml-2 flex size-11 items-center justify-center text-white hover:text-white"
        >
          <BackIcon size={22} />
        </Link>
      ) : (
        <LogoMark className="size-[34px] rounded-lg" />
      )}
      <h1 className="m-0 flex-1 text-[21px] text-white">{title}</h1>
    </header>
    {desktopTitle && (
      <h1 className="mx-auto mt-8 mb-0 hidden w-full max-w-xl px-4 text-[32px] lg:block">{title}</h1>
    )}
    </>
  );
}

const tabClass = "relative flex h-16 flex-col items-center justify-center gap-1 text-xs no-underline";
const tabs = [
  { href: "/app", label: "My work", icon: ListIcon },
  { href: "/app/log-visit", label: "Site visit", icon: PinIcon },
];
/** Sections reached from More on phones (everything but My work). */
const moreItems = staffNav.filter((i) => i.href !== "/app");

/** Phones and tablets: My work, Site visit, More (the other sections) and Profile. */
export function StaffTabBar() {
  const path = usePathname();
  const tabOn = (href: string) =>
    href === "/app" ? path === "/app" || path.startsWith("/app/work") : path === href;
  const moreOn = moreItems.some((i) => isNavActive(i, path)) && path !== "/app/log-visit";
  const moreBadge = moreItems.reduce((n, i) => n + (i.badge ?? 0), 0);
  const tone = (on: boolean) =>
    on ? "font-semibold text-brand hover:text-brand" : "font-medium text-ink-muted hover:text-ink";

  return (
    <nav
      aria-label="Staff"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {tabs.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={tabOn(href) ? "page" : undefined} className={cn(tabClass, tone(tabOn(href)))}>
          <Icon size={22} />
          {label}
        </Link>
      ))}
      <Sheet>
        <SheetTrigger className={cn(tabClass, tone(moreOn))}>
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
            <SheetDescription className="sr-only">Other staff sections</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            {moreItems.map((item) => {
              const Icon = item.icon;
              return (
                <SheetClose asChild key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isNavActive(item, path) ? "page" : undefined}
                    className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-ink no-underline hover:bg-page hover:text-ink aria-[current=page]:bg-page aria-[current=page]:font-semibold"
                  >
                    <Icon />
                    {item.label}
                    {item.badge ? <NavBadge count={item.badge} /> : null}
                  </Link>
                </SheetClose>
              );
            })}
            <p className="mx-3 mt-2 mb-0 text-[12.5px] text-ink-muted">
              Fees, Feasibility, Staff and Access control are admin only.
            </p>
          </div>
        </SheetContent>
      </Sheet>
      <Link
        href="/app/profile"
        aria-current={path === "/app/profile" ? "page" : undefined}
        className={cn(tabClass, tone(path === "/app/profile"))}
      >
        <UserIcon size={22} />
        Profile
      </Link>
    </nav>
  );
}

/** Content column for the phone screens. */
export function StaffBody({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex w-full max-w-xl flex-col gap-3.5 p-4">{children}</main>;
}
