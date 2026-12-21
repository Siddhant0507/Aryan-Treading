"use client";

import { useState, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { useComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const footerButton = "h-11 rounded-lg px-[18px] text-sm font-semibold";

/**
 * Popup with the design's layout: title (and optional line under it) with a close
 * button, a body, and a footer with Cancel and one main action.
 * The main action is not wired up yet: it closes this popup and shows the
 * "in development" popup for `feature`.
 */
export function FormDialog({
  trigger,
  title,
  description,
  width = 620,
  confirmLabel,
  confirmFeature,
  cancelLabel = "Cancel",
  danger = false,
  open: openProp,
  onOpenChange,
  children,
}: {
  /** Button that opens the popup. Leave out when `open` is controlled from outside. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: string;
  width?: 460 | 500 | 620 | 640 | 660 | 680;
  confirmLabel: string;
  confirmFeature: string;
  cancelLabel?: string;
  danger?: boolean;
  children: ReactNode;
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const showComingSoon = useComingSoon();

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {trigger && (
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      )}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(15,23,32,0.6)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => {
            // Start in the first field rather than on the close button.
            const first = (
              e.currentTarget as HTMLElement
            ).querySelector<HTMLElement>(
              "[data-dialog-body] input:not([type=hidden]), [data-dialog-body] textarea",
            );
            if (first) {
              e.preventDefault();
              first.focus();
            }
          }}
          className={cn(
            "fixed top-4 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 flex-col rounded-[14px] bg-white text-ink shadow-[0_24px_48px_rgba(15,23,32,0.3)] outline-none sm:top-10 sm:max-h-[calc(100dvh-5rem)]",
            {
              460: "max-w-[460px]",
              500: "max-w-[500px]",
              620: "max-w-[620px]",
              640: "max-w-[640px]",
              660: "max-w-[660px]",
              680: "max-w-[680px]",
            }[width],
          )}
        >
          <div className="flex items-start justify-between gap-4 px-5 pt-6 sm:px-6">
            <div>
              <DialogPrimitive.Title className="m-0 font-heading text-[26px] leading-tight font-bold">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 mb-0 text-sm text-ink-muted">
                  {description}
                </DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="sr-only">
                  {title}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label="Close"
              className="-mt-1 flex size-10 flex-none items-center justify-center rounded-lg text-ink-body outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </DialogPrimitive.Close>
          </div>

          <div
            data-dialog-body
            className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-6"
          >
            {children}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-line-soft px-5 py-4 sm:px-6">
            <DialogPrimitive.Close asChild>
              <Button
                variant="outline"
                className={cn(
                  footerButton,
                  "border-line-strong bg-white text-ink hover:bg-page hover:text-ink",
                )}
              >
                {cancelLabel}
              </Button>
            </DialogPrimitive.Close>
            <Button
              className={cn(
                footerButton,
                danger
                  ? "bg-danger text-white hover:bg-danger/90"
                  : "bg-brand text-white hover:bg-brand-hover",
              )}
              onClick={() => {
                setOpen(false);
                showComingSoon(confirmFeature);
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Label above a control, as in the design's forms. */
export function DialogField({
  id,
  label,
  className,
  children,
}: {
  id?: string;
  label: string;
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
    </div>
  );
}

/** Checkbox row (18px, brand colour) used in the design's forms. */
export function CheckRow({
  label,
  defaultChecked = true,
  className,
}: {
  label: ReactNode;
  defaultChecked?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2.5 text-sm",
        className,
      )}
    >
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        className="size-[18px] accent-brand"
      />
      {label}
    </label>
  );
}
