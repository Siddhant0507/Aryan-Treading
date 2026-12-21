"use client";

import { useState, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { useComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";

/**
 * Popup drawn as a bottom sheet on phones (handle, rounded top) and as a centred
 * card on wider screens. One full-width main action at the end, which isn't
 * wired up yet: it closes the sheet and shows the "in development" popup.
 */
export function SheetDialog({
  trigger,
  title,
  confirmLabel,
  confirmFeature,
  children,
}: {
  trigger: ReactNode;
  title: string;
  confirmLabel: string;
  confirmFeature: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const showComingSoon = useComingSoon();

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(15,23,32,0.6)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col gap-4 overflow-y-auto rounded-t-[18px] bg-white px-5 pt-3 pb-[calc(24px+env(safe-area-inset-bottom))] text-ink outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[440px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[14px] sm:pt-5 sm:pb-6 sm:shadow-[0_24px_48px_rgba(15,23,32,0.3)] sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:fade-in-0"
        >
          <div
            aria-hidden="true"
            className="h-[5px] w-11 flex-none self-center rounded-[3px] bg-line-strong sm:hidden"
          />
          <div className="flex items-center justify-between gap-3">
            <DialogPrimitive.Title className="m-0 font-heading text-2xl font-bold">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              {title}
            </DialogPrimitive.Description>
            <DialogPrimitive.Close
              aria-label="Close"
              className="-mr-2.5 flex size-11 flex-none items-center justify-center rounded-lg text-ink-body outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-brand/50"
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
          {children}
          <Button
            className="h-12 w-full rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover"
            onClick={() => {
              setOpen(false);
              showComingSoon(confirmFeature);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
