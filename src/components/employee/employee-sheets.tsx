"use client";

import type { ReactNode } from "react";

import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { ComingSoon } from "@/components/shared/coming-soon";
import { DialogField as Field } from "@/components/shared/form-dialog";
import { SheetDialog } from "@/components/shared/sheet-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { blockerReasons, myProfile } from "@/lib/employee-data";

const inputClass =
  "h-11 w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm placeholder:text-ink-muted/80";

/* ---------- 8.4 Report a blocker ---------- */

export function ReportBlockedSheet({
  children,
  taskKey,
  taskTitle,
}: {
  children: ReactNode;
  taskKey: string;
  taskTitle: string;
}) {
  return (
    <SheetDialog
      trigger={children}
      title="Report a blocker"
      confirmLabel="Notify admin"
      confirmFeature="Reporting blockers"
    >
      <div className="text-sm text-ink-muted">
        {taskKey} · {taskTitle}
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">Reason</legend>
        {blockerReasons.map((reason) => (
          <label
            key={reason}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[10px] border border-line-strong px-3.5 text-[15px] has-checked:border-2 has-checked:border-brand has-checked:bg-brand-soft has-checked:font-semibold"
          >
            <input
              type="radio"
              name="blocker-reason"
              value={reason}
              className="accent-brand"
            />
            {reason}
          </label>
        ))}
      </fieldset>
      <Field id="blocker-details" label="Details">
        <Textarea
          id="blocker-details"
          rows={3}
          placeholder="e.g. CNC plasma torch damaged. Cutting for R11 to R16 stopped."
          className="min-h-[86px] rounded-lg border-line-strong bg-white px-3 py-2.5 text-[15px] leading-normal md:text-[15px] placeholder:text-ink-muted/80"
        />
      </Field>
      <ComingSoon feature="Photo upload">
        <Button
          variant="outline"
          className="h-11 w-full rounded-lg border-dashed border-line-strong bg-white text-sm font-semibold text-ink hover:bg-page hover:text-ink"
        >
          + Add photo
        </Button>
      </ComingSoon>
    </SheetDialog>
  );
}

/* ---------- 8.8 Change password ---------- */

export function ChangePasswordSheet({ children }: { children: ReactNode }) {
  return (
    <SheetDialog
      trigger={children}
      title="Change password"
      confirmLabel="Update password"
      confirmFeature="Changing your password"
    >
      <Field id="cp-current" label="Current password">
        <Input
          id="cp-current"
          type="password"
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>
      <Field id="cp-new" label="New password">
        <Input
          id="cp-new"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          className={inputClass}
        />
      </Field>
      <Field id="cp-confirm" label="Confirm new password">
        <Input
          id="cp-confirm"
          type="password"
          autoComplete="new-password"
          className={inputClass}
        />
      </Field>
      <ForgotPasswordDialog email={myProfile.email}>
        <button
          type="button"
          className="self-start text-sm font-semibold text-brand-hover hover:text-brand-deep"
        >
          Forgot current password?
        </button>
      </ForgotPasswordDialog>
    </SheetDialog>
  );
}
