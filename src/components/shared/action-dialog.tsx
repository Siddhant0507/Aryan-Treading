"use client";

import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { buttonClass } from "@/components/kit/buttons";
import { DialogClose, FormDialog, type DialogWidth } from "@/components/shared/form-dialog";
import type { ActionResult } from "@/lib/auth-rules";

/** Popup whose fields are sent to a server action; shows its error or success message. */
export function ActionDialog({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  width = 480,
  confirmLabel,
  action,
  children,
}: {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  width?: DialogWidth;
  confirmLabel: string;
  action: (form: FormData) => Promise<ActionResult>;
  children: ReactNode;
}) {
  const formId = useId();
  const [openState, setOpenState] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const done = result !== null && "success" in result;

  const setOpen = (next: boolean) => {
    if (pending) return;
    if (next) setResult(null);
    setOpenState(next);
    onOpenChange?.(next);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const form = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      let next: ActionResult;
      try {
        next = await action(form);
      } catch {
        next = { error: "Something went wrong. Please try again." };
      }
      startTransition(() => setResult(next));
    });
  };

  return (
    <FormDialog
      trigger={trigger}
      open={openProp ?? openState}
      onOpenChange={setOpen}
      title={title}
      width={width}
      footer={
        done ? (
          <DialogClose className={buttonClass("primary")}>Done</DialogClose>
        ) : (
          <>
            <DialogClose className={buttonClass("outline")} disabled={pending}>
              Cancel
            </DialogClose>
            <button type="submit" form={formId} disabled={pending} className={buttonClass("primary")}>
              {pending ? "Saving…" : confirmLabel}
            </button>
          </>
        )
      }
    >
      {done ? (
        <p role="status" className="m-0 text-sm leading-[1.55] text-ink-body">
          {result.success}
        </p>
      ) : (
        <form id={formId} onSubmit={submit} className="flex flex-col gap-4">
          {children}
          {result && "error" in result && (
            <p role="alert" className="m-0 text-sm font-medium text-danger">
              {result.error}
            </p>
          )}
        </form>
      )}
    </FormDialog>
  );
}
