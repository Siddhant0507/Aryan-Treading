import Link from "next/link";
import type { ReactNode } from "react";

import {
  people,
  type PersonId,
  type Priority,
  type Tone,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

/** Shared pieces for the admin screens, styled after the design canvas. */

export const card = "rounded-xl border border-line bg-white";
export const labelClass = "text-[13px] font-semibold text-ink-body";
export const inputClass =
  "h-11 w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm placeholder:text-ink-muted/80";
export const outlineButton =
  "h-11 rounded-lg border-line-strong bg-white px-[18px] text-sm font-semibold text-ink hover:bg-page hover:text-ink";
export const primaryButton =
  "h-11 rounded-lg bg-brand px-[18px] text-sm font-semibold text-white hover:bg-brand-hover hover:text-white";
export const thClass =
  "py-3 pr-3 text-left text-xs font-semibold tracking-[0.5px] text-ink-muted uppercase";

export function AdminMain({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "flex flex-col gap-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-8",
        className,
      )}
    >
      {children}
    </main>
  );
}

export function PageHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[13px] text-ink-muted">{eyebrow}</p>
        )}
        <h1 className="m-0 text-[28px] font-bold sm:text-[34px]">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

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
            <Link
              href={item.href}
              className="text-ink-muted underline hover:text-ink"
            >
              {item.label}
            </Link>
          ) : (
            item.label
          )}
        </span>
      ))}
    </nav>
  );
}

const toneClass: Record<Tone, string> = {
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  peach: "bg-peach text-brand-deep",
  purple: "bg-purple-soft text-purple",
  gray: "bg-line-soft text-ink-chip",
  warn: "bg-warn-soft text-warn",
};

export function Avatar({
  person,
  size = 28,
  className,
}: {
  person: PersonId;
  size?: 28 | 32 | 34 | 36 | 52;
  className?: string;
}) {
  const p = people[person];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex flex-none items-center justify-center rounded-full text-[11.5px] font-semibold",
        person === "NA" ? "bg-navy-avatar text-white" : toneClass[p.tone],
        {
          28: "size-7",
          32: "size-8",
          34: "size-[34px]",
          36: "size-9",
          52: "size-[52px]",
        }[size],
        className,
      )}
    >
      {p.initials}
    </span>
  );
}

/** Small square-cornered project label used on board cards and task detail. */
export function ProjectTag({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span
      className={cn(
        "self-start rounded px-2 py-0.5 text-xs font-semibold",
        toneClass[tone],
      )}
    >
      {label}
    </span>
  );
}

const pillStyles = {
  in_progress: { label: "In progress", className: "bg-info-soft text-info" },
  on_hold: { label: "On hold", className: "bg-warn-soft text-warn" },
  blocked: { label: "Blocked", className: "bg-warn-soft text-warn" },
  planning: { label: "Planning", className: "bg-line-soft text-ink-chip" },
  todo: { label: "Not started", className: "bg-line-soft text-ink-chip" },
  completed: { label: "Completed", className: "bg-success-soft text-success" },
  done: { label: "Done", className: "bg-success-soft text-success" },
  active: { label: "Active", className: "bg-success-soft text-success" },
  inactive: { label: "Inactive", className: "bg-line-soft text-ink-chip" },
} as const;

export function Pill({ status }: { status: keyof typeof pillStyles }) {
  const s = pillStyles[status];
  return (
    <span
      className={cn(
        "rounded-full px-2 py-[3px] text-xs font-semibold whitespace-nowrap",
        s.className,
      )}
    >
      {s.label}
    </span>
  );
}

export function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === "high")
    return (
      <svg
        role="img"
        aria-label="High priority"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        className="fill-danger"
      >
        <path d="M12 4l7 8h-4v8H9v-8H5z" />
      </svg>
    );
  if (priority === "low")
    return (
      <svg
        role="img"
        aria-label="Low priority"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        className="fill-info"
      >
        <path d="M12 20l-7-8h4V4h6v8h4z" />
      </svg>
    );
  return (
    <svg
      role="img"
      aria-label="Medium priority"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      className="stroke-brand-hover"
      strokeWidth={3}
    >
      <path d="M5 9h14M5 15h14" />
    </svg>
  );
}

/** Thin progress bar (6px) used in cards and tables. Green when complete. */
export function ThinProgress({
  value,
  showValue = false,
  width,
  label,
}: {
  value: number;
  showValue?: boolean;
  width?: string;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("h-1.5 rounded-[3px] bg-track", width ?? "w-full")}
      >
        <div
          className={cn(
            "h-1.5 rounded-[3px]",
            value === 100 && !showValue ? "bg-success-strong" : "bg-brand",
          )}
          style={{ width: `${value}%` }}
        />
      </div>
      {showValue && <span className="text-xs font-semibold">{value}%</span>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  danger,
  className,
}: {
  label: string;
  value: ReactNode;
  danger?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(card, "p-[18px] sm:p-5", className)}>
      <div className="text-[13px] text-ink-muted">{label}</div>
      <div
        className={cn(
          "mt-1 font-heading text-[26px] leading-tight font-bold sm:text-[30px]",
          danger && "text-danger",
        )}
      >
        {value}
      </div>
    </div>
  );
}

/** Pill-shaped filter button. `selected` draws it dark, as in the design. */
export function chipClass(selected: boolean) {
  return cn(
    "inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap",
    selected
      ? "bg-navy text-white"
      : "border border-line-strong bg-white text-ink hover:bg-page",
  );
}
