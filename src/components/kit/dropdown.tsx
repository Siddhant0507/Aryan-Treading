"use client";

import type { ReactNode } from "react";
import { Select } from "radix-ui";

import { CheckIcon } from "@/components/icons";
import { inputClass } from "@/components/kit/form";
import { cn } from "@/lib/utils";

export type DropdownOption = {
  value: string;
  label: string;
  /** Second line, e.g. a designation. */
  detail?: string;
  /** Shown before the label, e.g. an avatar. */
  icon?: ReactNode;
};

/** Dropdown with the design's own menu instead of the browser's. Sends `name` with its form. */
export function Dropdown({
  id,
  name,
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  id?: string;
  name?: string;
  options: readonly DropdownOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <Select.Root
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onChange}
      disabled={disabled}
    >
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          inputClass,
          "group flex cursor-pointer items-center justify-between gap-2 text-left data-disabled:cursor-default data-disabled:text-ink-muted data-placeholder:text-ink-muted data-[state=open]:border-brand data-[state=open]:ring-2 data-[state=open]:ring-brand/30",
          className,
        )}
      >
        <span className="min-w-0 truncate">
          <Select.Value placeholder={placeholder} />
        </span>
        <Select.Icon asChild>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="flex-none text-ink-muted transition-transform group-data-[state=open]:rotate-180"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="z-[60] max-h-[min(300px,var(--radix-select-content-available-height))] w-(--radix-select-trigger-width) overflow-hidden rounded-[10px] border border-line bg-white text-ink shadow-[0_12px_28px_rgba(20,26,34,0.18)] data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <Select.Viewport className="p-1.5">
            {options.map((o) => (
              <Select.Item
                key={o.value}
                value={o.value}
                className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-page data-[state=checked]:bg-brand-soft data-[state=checked]:font-semibold"
              >
                {o.icon}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    <Select.ItemText>{o.label}</Select.ItemText>
                  </span>
                  {o.detail && (
                    <span className="block truncate text-[12.5px] font-normal text-ink-muted">
                      {o.detail}
                    </span>
                  )}
                </span>
                <Select.ItemIndicator className="flex-none text-brand">
                  <CheckIcon size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
