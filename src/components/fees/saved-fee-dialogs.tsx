"use client";

import { Suspense, use, useId, useState, type ReactNode } from "react";

import { createFee, deleteFee, updateFee } from "@/app/fee-actions";
import { DatePicker } from "@/components/kit/date-picker";
import { Dropdown } from "@/components/kit/dropdown";
import { Field, FormGrid, Input, InputWithUnit, Textarea } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";
import { feeTypes, otherFee } from "@/lib/data/fees";
import type { FeeProject, SavedFee } from "@/lib/fees";
import { formatRupees } from "@/lib/money";

export type FeeProjects = Promise<FeeProject[] | null>;

function ProjectDropdown({ id, projects, current }: { id: string; projects: FeeProjects; current?: string }) {
  const list = use(projects);
  return (
    <Dropdown
      id={id}
      name="project_id"
      placeholder={
        !list ? "Could not load projects" : list.length === 0 ? "No projects added yet" : "Choose a project"
      }
      disabled={!list?.length}
      defaultValue={current}
      options={(list ?? []).map((p) => ({ value: p.id, label: p.name }))}
    />
  );
}

/** Fee type, with a name to fill in for "Other". */
function FeeTypeFields({ id, name }: { id: string; name?: string }) {
  const listed = !name || (feeTypes.includes(name) && name !== otherFee);
  const [type, setType] = useState(listed ? (name ?? "") : otherFee);
  return (
    <>
      <Field id={`${id}t`} label="Fee type">
        <Dropdown
          id={`${id}t`}
          name="type"
          placeholder="Choose a fee type"
          value={type}
          onChange={setType}
          options={feeTypes.map((t) => ({ value: t, label: t }))}
        />
      </Field>
      {type === otherFee && (
        <Field id={`${id}o`} label="Name of the fee">
          <Input
            id={`${id}o`}
            name="other_name"
            required
            maxLength={200}
            autoComplete="off"
            defaultValue={listed ? "" : name}
            placeholder="e.g. Tree authority deposit"
          />
        </Field>
      )}
    </>
  );
}

/** 7.2 Add a fee, or edit the one given. */
export function SavedFeeDialog({
  trigger,
  projects,
  fee: f,
}: {
  trigger: ReactNode;
  projects: FeeProjects;
  fee?: SavedFee;
}) {
  const id = useId();
  return (
    <ActionDialog
      trigger={trigger}
      title={f ? "Edit fee" : "Add fee"}
      width={600}
      confirmLabel={f ? "Save fee" : "Add fee"}
      action={f ? updateFee : createFee}
    >
      {f && <input type="hidden" name="fee_id" value={f.id} />}
      <FormGrid>
        <Field id={`${id}p`} label="Project" className="sm:col-span-2">
          <Suspense
            fallback={<Dropdown id={`${id}p`} options={[]} placeholder="Loading projects…" disabled />}
          >
            <ProjectDropdown id={`${id}p`} projects={projects} current={f?.project.id} />
          </Suspense>
        </Field>
        <FeeTypeFields id={id} name={f?.name} />
        <Field id={`${id}a`} label="Amount">
          <InputWithUnit
            id={`${id}a`}
            name="amount"
            unit="₹"
            before
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 1,85,000"
            defaultValue={f ? formatRupees(f.amount).replace("₹", "") : ""}
          />
        </Field>
        <Field id={`${id}d`} label="Due date">
          <DatePicker id={`${id}d`} name="due_on" defaultValue={f?.due} />
        </Field>
        <Field id={`${id}w`} label="Paid on" hint="Leave empty until it is paid.">
          <DatePicker id={`${id}w`} name="paid_on" defaultValue={f?.paidOn ?? ""} />
        </Field>
        <Field id={`${id}r`} label="Receipt / challan no.">
          <Input
            id={`${id}r`}
            name="receipt"
            maxLength={200}
            autoComplete="off"
            placeholder="e.g. DC-2026-1142"
            defaultValue={f?.receipt ?? ""}
          />
        </Field>
        <Field id={`${id}n`} label="Note" className="sm:col-span-2">
          <Textarea
            id={`${id}n`}
            name="note"
            rows={3}
            maxLength={2000}
            placeholder="Optional, e.g. paid by client directly"
            defaultValue={f?.note ?? ""}
          />
        </Field>
      </FormGrid>
    </ActionDialog>
  );
}

export function DeleteFeeDialog({ trigger, fee: f }: { trigger: ReactNode; fee: SavedFee }) {
  return (
    <ActionDialog
      trigger={trigger}
      title="Delete this fee?"
      width={480}
      confirmLabel="Delete fee"
      confirmVariant="danger"
      pendingLabel="Deleting…"
      action={deleteFee}
    >
      <input type="hidden" name="fee_id" value={f.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        {f.name} ({formatRupees(f.amount)}) will be removed from {f.project.name}. This can&apos;t be
        undone.
      </p>
    </ActionDialog>
  );
}
