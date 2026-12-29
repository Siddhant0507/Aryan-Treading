import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Main column of an admin page: padding and the 24px rhythm between blocks. */
export function PageMain({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "flex min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8",
        className,
      )}
    >
      {children}
    </main>
  );
}

/** Small grey line above the page title, the title, and actions on the right. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="text-[13px] text-ink-muted">{eyebrow}</div>}
        <h1 className="mt-0.5 mb-0 text-[28px] leading-tight sm:text-[32px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 mb-0 text-sm text-ink-muted">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      )}
    </header>
  );
}

/** "Projects / Sharma Residence" trail. */
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-ink-muted">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && " / "}
          {item.href ? (
            <Link href={item.href} className="hover:underline">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Table header and cell looks. */
export const thClass =
  "border-b border-line pr-3 pb-2.5 text-left text-xs font-semibold tracking-[0.4px] whitespace-nowrap text-ink-muted uppercase";
export const tdClass =
  "border-b border-line-soft py-3 pr-3 align-middle text-sm";

/** Horizontal scroll box for wide tables on small screens. */
export function TableScroll({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative -mx-1 overflow-x-auto px-1", className)}>{children}</div>
  );
}
