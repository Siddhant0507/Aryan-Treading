"use client";

import type { ReactNode } from "react";

import {
  addStaff,
  removeStaff,
  restoreStaff,
  setStaffPassword,
  updateStaff,
} from "@/app/admin/actions";
import { NewPasswordFields } from "@/components/auth/new-password-fields";
import { Field, FormGrid, Input } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";
import type { SavedStaff } from "@/lib/staff";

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

type MemberPopup = { trigger: ReactNode; member: SavedStaff };

/** 6.3 Edit a staff member's details and sign-in email. */
export function EditStaffDialog({ trigger, member: m }: MemberPopup) {
  return (
    <ActionDialog
      trigger={trigger}
      title="Edit staff member"
      width={640}
      confirmLabel="Save changes"
      action={updateStaff}
    >
      <input type="hidden" name="staff_id" value={m.id} />
      <FormGrid>
        <Field id="es_name" label="Full name">
          <Input id="es_name" name="full_name" required maxLength={200} defaultValue={m.name} />
        </Field>
        <Field id="es_des" label="Designation">
          <Input
            id="es_des"
            name="designation"
            maxLength={200}
            defaultValue={m.designation ?? ""}
            placeholder="e.g. Junior architect"
          />
        </Field>
        <Field id="es_email" label="Email (used to sign in)">
          <Input
            id="es_email"
            name="email"
            type="email"
            autoComplete="off"
            required
            maxLength={200}
            defaultValue={m.email}
          />
        </Field>
        <Field id="es_phone" label="Phone (WhatsApp)">
          <Input
            id="es_phone"
            name="phone"
            type="tel"
            autoComplete="off"
            maxLength={200}
            defaultValue={m.phone ?? ""}
          />
        </Field>
      </FormGrid>
    </ActionDialog>
  );
}

/** 6.4 Remove a staff member: blocks their sign-in and keeps their work. */
export function RemoveStaffDialog({ trigger, member: m, openTasks }: MemberPopup & { openTasks: number }) {
  return (
    <ActionDialog
      trigger={trigger}
      title={`Remove ${m.name}?`}
      width={480}
      confirmLabel="Remove"
      confirmVariant="danger"
      pendingLabel="Removing…"
      action={removeStaff}
    >
      <input type="hidden" name="staff_id" value={m.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        {m.name} will no longer be able to sign in. If they are signed in now, that can last up to
        an hour.
        {openTasks > 0 &&
          ` Their ${openTasks} pending ${openTasks === 1 ? "task stays" : "tasks stay"} on the board so you can allot ${openTasks === 1 ? "it" : "them"} to someone else.`}{" "}
        You can restore them later.
      </p>
    </ActionDialog>
  );
}

export function RestoreStaffDialog({ trigger, member: m }: MemberPopup) {
  return (
    <ActionDialog
      trigger={trigger}
      title={`Restore ${m.name}?`}
      width={480}
      confirmLabel="Restore"
      pendingLabel="Restoring…"
      action={restoreStaff}
    >
      <input type="hidden" name="staff_id" value={m.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        {m.name} will be able to sign in again with their old password, and you can allot work to
        them.
      </p>
    </ActionDialog>
  );
}
