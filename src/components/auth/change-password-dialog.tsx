"use client";

import type { ReactNode } from "react";

import { changePassword } from "@/app/login/password-actions";
import { NewPasswordFields } from "@/components/auth/new-password-fields";
import { Field, Input } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";

/** Changes the signed-in person's own password. Used by the admin and staff. */
export function ChangePasswordDialog({
  trigger,
  open,
  onOpenChange,
}: {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <ActionDialog
      trigger={trigger}
      open={open}
      onOpenChange={onOpenChange}
      title="Change password"
      width={460}
      confirmLabel="Change password"
      action={changePassword}
    >
      <Field id="cp_now" label="Current password">
        <Input id="cp_now" name="current_password" type="password" autoComplete="current-password" required />
      </Field>
      <NewPasswordFields idPrefix="cp" />
    </ActionDialog>
  );
}
