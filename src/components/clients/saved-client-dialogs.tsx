"use client";

import { useId, type ReactNode } from "react";

import { addClient, deleteClient, updateClient } from "@/app/client-actions";
import { buttonClass } from "@/components/kit/buttons";
import { Field, FormGrid, Input, Textarea } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";
import { DialogClose, FormDialog } from "@/components/shared/form-dialog";
import type { SavedClient } from "@/lib/clients";

/** 5.2 Add a client, or edit the one given. */
export function ClientDialog({ trigger, client: c }: { trigger: ReactNode; client?: SavedClient }) {
  const id = useId();
  return (
    <ActionDialog
      trigger={trigger}
      title={c ? "Edit client" : "Add client"}
      width={640}
      confirmLabel={c ? "Save changes" : "Add client"}
      action={c ? updateClient : addClient}
    >
      {c && <input type="hidden" name="client_id" value={c.id} />}
      <FormGrid>
        <Field id={`${id}n`} label="Client name" className="sm:col-span-2">
          <Input
            id={`${id}n`}
            name="name"
            required
            maxLength={200}
            autoComplete="off"
            defaultValue={c?.name}
            placeholder="e.g. Mr. Vinod Joshi"
          />
        </Field>
        <Field id={`${id}p`} label="Phone (WhatsApp)">
          <Input
            id={`${id}p`}
            name="phone"
            type="tel"
            autoComplete="off"
            defaultValue={c?.phone ?? "+91 "}
          />
        </Field>
        <Field id={`${id}e`} label="Email">
          <Input
            id={`${id}e`}
            name="email"
            type="email"
            maxLength={200}
            autoComplete="off"
            defaultValue={c?.email ?? ""}
            placeholder="name@email.com"
          />
        </Field>
        <Field id={`${id}a`} label="Address" className="sm:col-span-2">
          <Input
            id={`${id}a`}
            name="address"
            maxLength={200}
            autoComplete="off"
            defaultValue={c?.address ?? ""}
            placeholder="e.g. Ravet, Pune"
          />
        </Field>
        <Field id={`${id}o`} label="Notes" className="sm:col-span-2">
          <Textarea
            id={`${id}o`}
            name="notes"
            rows={3}
            maxLength={2000}
            defaultValue={c?.notes ?? ""}
            placeholder="Optional"
          />
        </Field>
      </FormGrid>
      <p className="m-0 text-[13px] text-ink-muted">
        {c
          ? "A new name, phone or email also shows in this client's projects."
          : "You can then choose this client when you create a project."}
      </p>
    </ActionDialog>
  );
}

/** 5.3 Delete a client. One who still has projects is kept. */
export function DeleteClientDialog({ trigger, client: c }: { trigger: ReactNode; client: SavedClient }) {
  const title = `Delete ${c.name}?`;
  if (c.projects.length > 0) {
    return (
      <FormDialog
        trigger={trigger}
        title={title}
        width={480}
        focusFirstField={false}
        footer={<DialogClose className={buttonClass("primary")}>Close</DialogClose>}
      >
        <p className="m-0 text-sm leading-[1.55] text-ink-body">
          {c.name} can&apos;t be deleted while they have a project. Delete these from the Projects
          page first:
        </p>
        <ul className="m-0 pl-[18px] text-sm">
          {c.projects.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      </FormDialog>
    );
  }
  return (
    <ActionDialog
      trigger={trigger}
      title={title}
      width={480}
      confirmLabel="Delete client"
      confirmVariant="danger"
      pendingLabel="Deleting…"
      action={deleteClient}
    >
      <input type="hidden" name="client_id" value={c.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        This removes their contact details and notes. This can&apos;t be undone.
      </p>
    </ActionDialog>
  );
}
