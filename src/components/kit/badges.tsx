import type { ReactNode } from "react";

import { toneClass, type Tone } from "@/components/kit/tone";
import { cn } from "@/lib/utils";

/** Square-cornered bold label, e.g. the authority (PCMC) or a document type. */
export function Tag({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-md px-[9px] py-[3px] text-xs font-bold whitespace-nowrap",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Rounded status label, e.g. "In progress", "Paid", "High". */
export function Pill({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-[9px] py-[3px] text-xs font-semibold whitespace-nowrap",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Round initials badge. */
export function Avatar({
  initials,
  tone,
  size = 32,
  className,
}: {
  initials: string;
  tone: Tone;
  size?: 28 | 32 | 36 | 40 | 44 | 48 | 56 | 64 | 72;
  className?: string;
}) {
  const sizeClass = {
    28: "size-7 text-[11px]",
    32: "size-8 text-[11px]",
    36: "size-9 text-xs",
    40: "size-10 text-[13px]",
    44: "size-11 text-sm",
    48: "size-12 text-base",
    56: "size-14 text-lg",
    64: "size-16 text-xl",
    72: "size-18 text-2xl",
  }[size];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex flex-none items-center justify-center rounded-full font-bold",
        sizeClass,
        toneClass[tone],
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** Gold tile with an icon, used on quick actions and empty states. */
export function IconTile({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-9 flex-none items-center justify-center rounded-lg bg-brand-soft text-brand",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Amber tip box under forms. */
export function Note({
  tone = "warn",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg px-3 py-2.5 text-[13px] leading-normal",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
