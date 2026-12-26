"use client";

import type { ReactNode } from "react";

import { Field, Input } from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";

export function ChangePasswordDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <FormDialog
      trigger={trigger}
      title="Change password"
      width={460}
      confirmLabel="Change password"
      confirmFeature="Changing passwords"
    >
      <Field id="cp_now" label="Current password">
        <Input id="cp_now" type="password" autoComplete="current-password" />
      </Field>
      <Field id="cp_new" label="New password" hint="At least 8 characters.">
        <Input id="cp_new" type="password" autoComplete="new-password" />
      </Field>
      <Field id="cp_again" label="New password again">
        <Input id="cp_again" type="password" autoComplete="new-password" />
      </Field>
    </FormDialog>
  );
}
