"use client";

import { useState, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { buttonClass, type ButtonVariant } from "@/components/kit/buttons";
import { CloseIcon } from "@/components/icons";
import { useComingSoon } from "@/components/shared/coming-soon";
import { cn } from "@/lib/utils";

const widths = {
  460: "max-w-[460px]",
  480: "max-w-[480px]",
  520: "max-w-[520px]",
  560: "max-w-[560px]",
  600: "max-w-[600px]",
  640: "max-w-[640px]",
  680: "max-w-[680px]",
  720: "max-w-[720px]",
  760: "max-w-[760px]",
  860: "max-w-[860px]",
  920: "max-w-[920px]",
};

export type DialogWidth = keyof typeof widths;

/**
 * Popup with the design's layout: serif title (and a line under it) with a
 * close button, a body, and a footer with Cancel and one main action.
 * The main action isn't wired up yet: it closes this popup and shows the
 * "in development" popup for `confirmFeature`. Pass `footer` to draw your own.
 */
export function FormDialog({
  trigger,
  title,
  description,
  width = 600,
  confirmLabel,
  confirmFeature,
  confirmVariant = "primary",
  confirmIcon,
  cancelLabel = "Cancel",
  footer,
  focusFirstField = true,
  open: openProp,
  onOpenChange,
  children,
}: {
  /** Button that opens the popup. Leave out when `open` is controlled from outside. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  width?: DialogWidth;
  confirmLabel?: string;
  confirmFeature?: string;
  confirmVariant?: ButtonVariant;
  confirmIcon?: ReactNode;
  cancelLabel?: string;
  /** Replaces the default Cancel + confirm buttons. */
  footer?: ReactNode;
  /** Turn off for popups people open to read, so focus starts on the close button. */
  focusFirstField?: boolean;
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
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(20,26,34,0.58)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(e) => {
            if (!focusFirstField) return;
            // Start in the first field rather than on the close button.
            const first = (
              e.currentTarget as HTMLElement
            ).querySelector<HTMLElement>(
              "[data-dialog-body] input:not([type=hidden]):not([type=radio]):not([type=checkbox]), [data-dialog-body] textarea",
            );
            if (first) {
              e.preventDefault();
              first.focus();
            }
          }}
          className={cn(
            "fixed top-4 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 flex-col rounded-[14px] bg-white text-ink shadow-[0_24px_48px_rgba(20,26,34,0.3)] outline-none sm:top-8 sm:max-h-[calc(100dvh-4rem)]",
            widths[width],
          )}
        >
          <div className="flex items-start justify-between gap-4 px-5 pt-6 sm:px-6">
            <div className="min-w-0">
              <DialogPrimitive.Title className="m-0 text-2xl leading-tight">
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
              <CloseIcon size={20} />
            </DialogPrimitive.Close>
          </div>

          <div
            data-dialog-body
            className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-6"
          >
            {children}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-line-soft px-5 py-4 sm:px-6">
            {footer ?? (
              <>
                <DialogPrimitive.Close className={buttonClass("outline")}>
                  {cancelLabel}
                </DialogPrimitive.Close>
                {confirmLabel && (
                  <button
                    type="button"
                    className={buttonClass(confirmVariant)}
                    onClick={() => {
                      setOpen(false);
                      showComingSoon(confirmFeature ?? confirmLabel);
                    }}
                  >
                    {confirmIcon}
                    {confirmLabel}
                  </button>
                )}
              </>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Closes the popup it sits in; use inside a custom `footer`. */
export const DialogClose = DialogPrimitive.Close;

/** Footer button that closes the popup and shows the "in development" popup. */
export function DialogComingSoonButton({
  feature,
  variant = "primary",
  children,
}: {
  feature: string;
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  const showComingSoon = useComingSoon();
  return (
    <DialogPrimitive.Close
      className={buttonClass(variant)}
      onClick={() => showComingSoon(feature)}
    >
      {children}
    </DialogPrimitive.Close>
  );
}
