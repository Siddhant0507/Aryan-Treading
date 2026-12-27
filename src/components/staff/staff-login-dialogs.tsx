"use client";

import type { ReactNode } from "react";

import { addStaff, setStaffPassword } from "@/app/admin/actions";
import { NewPasswordFields } from "@/components/auth/new-password-fields";
import { Field, FormGrid, Input } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";

/** 6.3 Add staff member: creates their login. */
export function AddStaffDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <ActionDialog
      trigger={trigger}
      title="Add staff member"
      width={640}
      confirmLabel="Add staff member"
      action={addStaff}
    >
      <FormGrid>
        <Field id="as_name" label="Full name">
          <Input id="as_name" name="full_name" placeholder="e.g. Kiran Mane" required />
        </Field>
        <Field id="as_des" label="Designation">
          <Input id="as_des" name="designation" placeholder="e.g. Junior architect" />
        </Field>
        <Field id="as_email" label="Email (used to sign in)">
          <Input id="as_email" name="email" type="email" autoComplete="off" required />
        </Field>
        <Field id="as_phone" label="Phone (WhatsApp)">
          <Input id="as_phone" name="phone" type="tel" autoComplete="off" />
        </Field>
        <NewPasswordFields idPrefix="as" label="Login password" />
      </FormGrid>
    </ActionDialog>
  );
}

/** Admin sets a new password for one staff member. */
export function SetStaffPasswordDialog({
  staffId,
  name,
  trigger,
}: {
  staffId: string;
  name: string;
  trigger: ReactNode;
}) {
  return (
    <ActionDialog
      trigger={trigger}
      title={`Set password for ${name}`}
      width={460}
      confirmLabel="Set password"
      action={setStaffPassword}
    >
      <input type="hidden" name="staff_id" value={staffId} />
      <NewPasswordFields idPrefix="sp" />
    </ActionDialog>
  );
}
