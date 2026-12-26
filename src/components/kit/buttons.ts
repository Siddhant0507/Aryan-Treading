import { cn } from "@/lib/utils";

/** Button looks from the design, for <Link>, <a> and <button> alike. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap no-underline transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0";

const sizes = {
  md: "h-11 px-[18px] text-sm",
  sm: "h-9 px-3 text-[13px]",
  lg: "h-12 px-5 text-[15px]",
};

const variants = {
  /** Navy: the usual main action. */
  primary: "bg-navy text-white hover:bg-navy-raised hover:text-white",
  /** Gold: the one highlighted action on a page. */
  gold: "bg-brand text-white hover:bg-brand-hover hover:text-white",
  outline:
    "border border-line-strong bg-white text-ink hover:bg-page hover:text-ink",
  /** Outline on the dark hero band. */
  ghostDark:
    "border border-navy-outline bg-transparent text-white hover:bg-navy-raised hover:text-white",
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp/90 hover:text-white",
  danger: "bg-danger text-white hover:bg-danger/90 hover:text-white",
  dangerOutline:
    "border border-line-strong bg-white text-danger hover:bg-danger-soft hover:text-danger",
};

export type ButtonVariant = keyof typeof variants;

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: keyof typeof sizes = "md",
  className?: string,
) {
  return cn(base, sizes[size], variants[variant], className);
}

/** 36px square icon button with a light border (table row actions). */
export function iconButtonClass(className?: string) {
  return cn(
    "inline-flex size-9 flex-none items-center justify-center rounded-lg border border-line bg-white text-ink-body outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-brand/50",
    className,
  );
}

/** Round filter chip: navy when selected. */
export function chipClass(selected: boolean, className?: string) {
  return cn(
    "inline-flex h-9 items-center justify-center gap-2 rounded-full px-3.5 text-[13px] whitespace-nowrap no-underline outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
    selected
      ? "bg-navy font-semibold text-white hover:text-white"
      : "border border-line-strong bg-white font-medium text-ink-body hover:bg-page hover:text-ink-body",
    className,
  );
}

/** Text link in the brand gold (14px, semibold). */
export const linkClass =
  "text-sm font-semibold text-brand-hover no-underline hover:text-brand-deep hover:underline";
