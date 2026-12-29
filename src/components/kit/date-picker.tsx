"use client";

import { useState } from "react";
import { addYears, endOfYear, format, isValid, parse, startOfYear } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { buttonClass } from "@/components/kit/buttons";
import { inputClass } from "@/components/kit/form";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/lib/today";
import { cn } from "@/lib/utils";

/** How dates are written across the app, e.g. "05 Jan 2027". */
const style = "dd MMM yyyy";

function toDate(text: string) {
  const date = parse(text, style, new Date());
  return isValid(date) ? date : undefined;
}

/** "05 Jan 2027" as "2027-01-05"; empty when it isn't a full date. */
export function toIsoDay(text: string) {
  const date = toDate(text);
  return date ? format(date, "yyyy-MM-dd") : "";
}

/**
 * Date field that opens the shadcn calendar. Values are text like
 * "05 Jan 2027"; text that isn't a full date ("Mar 2028") is shown as it is
 * until a day is picked. With `name`, the form gets YYYY-MM-DD.
 */
export function DatePicker({
  id,
  name,
  value: valueProp,
  defaultValue = "",
  onChange,
  placeholder = "Pick a date",
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  /** For fields without a visible label; the date is read out after it. */
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp ?? valueState;
  const selected = toDate(value);
  // The office's date, even on a device set to another time zone.
  const today = formatDate(new Date(), "short");
  const todayDate = toDate(today)!;

  const pick = (next: string) => {
    setValueState(next);
    onChange?.(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        aria-label={ariaLabel && `${ariaLabel}: ${value || "not set"}`}
        disabled={disabled}
        className={cn(
          inputClass,
          "flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-default data-[state=open]:border-brand data-[state=open]:ring-2 data-[state=open]:ring-brand/30",
          !value && "text-ink-muted",
          className,
        )}
      >
        <span className="min-w-0 truncate">{value || placeholder}</span>
        <CalendarIcon aria-hidden="true" size={16} className="flex-none text-ink-muted" />
      </PopoverTrigger>
      {name && (
        <input type="hidden" name={name} value={toIsoDay(value)} />
      )}
      <PopoverContent
        align="start"
        sideOffset={6}
        collisionPadding={12}
        aria-label="Choose a date"
        className="z-[60] max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto rounded-[10px] border border-line p-0 shadow-[0_12px_28px_rgba(20,26,34,0.18)] ring-0"
      >
        <Calendar
          mode="single"
          autoFocus
          captionLayout="dropdown"
          startMonth={startOfYear(addYears(todayDate, -10))}
          endMonth={endOfYear(addYears(todayDate, 15))}
          defaultMonth={selected ?? todayDate}
          today={todayDate}
          selected={selected}
          // Picking the chosen day again keeps it; Clear removes it.
          onSelect={(date) => pick(date ? format(date, style) : value)}
          className="p-3 [--cell-size:--spacing(9)]"
        />
        <div className="flex justify-between border-t border-line-soft px-3 py-2">
          <button
            type="button"
            disabled={!value}
            onClick={() => pick("")}
            className={buttonClass("outline", "sm", "disabled:opacity-50")}
          >
            Clear
          </button>
          <button type="button" onClick={() => pick(today)} className={buttonClass("outline", "sm")}>
            Today
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
