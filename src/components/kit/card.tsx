import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** White panel with the warm border, as every section in the design. */
export function Card({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag className={cn("rounded-xl border border-line bg-white p-5 sm:p-6", className)}>
      {children}
    </Tag>
  );
}

/** Card with a serif heading and actions (links, buttons) on its right. */
export function SectionCard({
  title,
  actions,
  children,
  className,
  headingLevel = 2,
}: {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Card className={className}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Heading className="m-0 text-[21px]">{title}</Heading>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
        )}
      </div>
      {children}
    </Card>
  );
}

/** Small figure card: label, big serif number, line under it. */
export function StatCard({
  label,
  value,
  sub,
  valueClass,
  href,
  leading,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  valueClass?: string;
  href?: string;
  leading?: ReactNode;
  className?: string;
}) {
  const body = (
    <>
      {leading}
      <div className="min-w-0">
        <div className="text-[13px] text-ink-muted">{label}</div>
        <div
          className={cn(
            "mt-1 font-heading text-[28px] leading-tight font-bold",
            valueClass,
          )}
        >
          {value}
        </div>
        {sub && <div className="mt-0.5 text-[12.5px] text-ink-muted">{sub}</div>}
      </div>
    </>
  );
  const cls = cn(
    "flex items-center gap-4 rounded-xl border border-line bg-white px-5 py-[18px] text-ink no-underline",
    href && "transition-colors hover:border-line-strong hover:text-ink",
    className,
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** Row with a bottom hairline, used in card lists. */
export function ListRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-b border-line-soft py-2.5 last:border-b-0", className)}>
      {children}
    </div>
  );
}
