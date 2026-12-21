"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** shadcn Select styled like the design's 44px dropdowns. Options are plain labels. */
export function FormSelect({
  id,
  options,
  defaultValue,
  ariaLabel,
  className,
  triggerClassName,
}: {
  id?: string;
  options: readonly string[];
  defaultValue?: string;
  ariaLabel?: string;
  className?: string;
  triggerClassName?: string;
}) {
  return (
    <div className={className}>
      <Select defaultValue={defaultValue ?? options[0]}>
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          className={cn(
            "w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink data-[size=default]:h-11",
            triggerClassName,
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
