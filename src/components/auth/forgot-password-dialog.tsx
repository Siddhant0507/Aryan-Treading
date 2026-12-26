"use client";

import type { ReactNode } from "react";

import { Field, Input } from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { admin } from "@/lib/data/staff";

/** 1.2 Forgot password: staff ask the admin; the admin gets a reset link. Design only. */
export function ForgotPasswordDialog({ children }: { children: ReactNode }) {
  return (
    <FormDialog
      trigger={children}
      title="Reset your password"
      width={480}
      cancelLabel="Back to sign in"
      confirmLabel="Send reset link"
      confirmFeature="Password reset"
    >
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        Staff: ask the admin to set a new password in Access control. Admin:
        enter your email and we will send a reset link.
      </p>
      <Field id="fp_email" label="Admin email">
        <Input id="fp_email" type="email" defaultValue={admin.email} />
      </Field>
    </FormDialog>
  );
}
