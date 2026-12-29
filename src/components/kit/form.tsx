import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

import type { Tone } from "@/components/kit/tone";
import { cn } from "@/lib/utils";

/** Form controls styled as in the design: 44px, warm border, 8px corners. */

export const inputClass =
  "h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-sm text-ink outline-none placeholder:text-ink-muted/80 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 disabled:bg-page";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="text" className={cn(inputClass, className)} {...props} />;
}

export function Select({
  className,
  options,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { options: readonly string[] }) {
  return (
    <select className={cn(inputClass, "pr-8", className)} {...props}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(inputClass, "h-auto min-h-[88px] py-2.5 leading-normal", className)}
      {...props}
    />
  );
}

/** Input with a unit after it ("sq m") or a symbol before it ("₹"). */
export function InputWithUnit({
  unit,
  before = false,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { unit: string; before?: boolean }) {
  return (
    <div className="relative">
      <input
        type="text"
        className={cn(inputClass, before ? "pl-7" : "pr-14", className)}
        {...props}
      />
      <span
        className={cn(
          "pointer-events-none absolute top-3 text-[13px] text-ink-muted",
          before ? "left-3" : "right-3",
        )}
      >
        {unit}
      </span>
    </div>
  );
}

/** Label above a control. Give `id` to tie the label to the control. */
export function Field({
  id,
  label,
  hint,
  className,
  children,
}: {
  id?: string;
  label: ReactNode;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {id ? (
        <label htmlFor={id} className="text-[13px] font-semibold text-ink-body">
          {label}
        </label>
      ) : (
        <span className="text-[13px] font-semibold text-ink-body">{label}</span>
      )}
      {children}
      {hint && <span className="text-[12.5px] text-ink-muted">{hint}</span>}
    </div>
  );
}

/** Two-column form grid that stacks on phones. */
export function FormGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      {children}
    </div>
  );
}

/** Checkbox row (18px, navy). */
export function CheckRow({
  label,
  defaultChecked = true,
  disabled,
  className,
}: {
  label: ReactNode;
  defaultChecked?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-10 items-center gap-2.5 text-sm",
        disabled ? "text-ink-muted" : "cursor-pointer",
        className,
      )}
    >
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        disabled={disabled}
        className="size-[18px] flex-none accent-navy"
      />
      {label}
    </label>
  );
}

/**
 * Radio drawn as a card: thick tinted border when chosen.
 * Uncontrolled: use `defaultChecked` on one of a group with the same `name`.
 */
export function RadioCard({
  name,
  value,
  defaultChecked,
  title,
  detail,
  tone = "info",
  titleClass,
  className,
}: {
  name: string;
  value: string;
  defaultChecked?: boolean;
  title: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  /** Colour for the title, e.g. the authority colour. */
  titleClass?: string;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-2.5 rounded-[10px] border border-line-strong bg-white p-3 has-[:checked]:border-2 has-[:checked]:p-[11px]",
        {
          info: "has-[:checked]:border-info has-[:checked]:bg-info-tint",
          purple: "has-[:checked]:border-purple has-[:checked]:bg-purple-soft",
          teal: "has-[:checked]:border-teal has-[:checked]:bg-teal-soft",
          success: "has-[:checked]:border-success has-[:checked]:bg-success-soft",
          warn: "has-[:checked]:border-warn has-[:checked]:bg-warn-soft",
          danger: "has-[:checked]:border-danger has-[:checked]:bg-danger-soft",
          gold: "has-[:checked]:border-brand has-[:checked]:bg-brand-soft",
          navy: "has-[:checked]:border-navy has-[:checked]:bg-page",
          idle: "has-[:checked]:border-ink-faint has-[:checked]:bg-idle",
          locked: "has-[:checked]:border-locked-ink has-[:checked]:bg-locked",
        }[tone],
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className={cn("mt-[3px] flex-none", {
          info: "accent-info",
          purple: "accent-purple",
          teal: "accent-teal",
          success: "accent-success",
          warn: "accent-warn",
          danger: "accent-danger",
          gold: "accent-brand",
          navy: "accent-navy",
          idle: "accent-ink-faint",
          locked: "accent-locked-ink",
        }[tone])}
      />
      <span className="min-w-0 flex-1 text-sm">
        <b className={cn("text-sm", titleClass)}>
          {title}
        </b>
        {detail && (
          <span className="block text-[12.5px] text-ink-muted">{detail}</span>
        )}
      </span>
    </label>
  );
}
