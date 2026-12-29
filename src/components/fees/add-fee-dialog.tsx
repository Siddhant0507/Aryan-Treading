"use client";

import type { ReactNode } from "react";

import { DatePicker } from "@/components/kit/date-picker";
import {
  Field,
  FormGrid,
  Input,
  InputWithUnit,
  Select,
  Textarea,
} from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { feeTypes, type Fee } from "@/lib/data/fees";
import { projects } from "@/lib/data/projects";

/** 7.2 Add fee (or edit one, when `fee` is given). */
export function FeeDialog({ trigger, fee }: { trigger: ReactNode; fee?: Fee }) {
  const editing = Boolean(fee);
  return (
    <FormDialog
      trigger={trigger}
      title={editing ? "Edit fee" : "Add fee"}
      width={600}
      confirmLabel={editing ? "Save fee" : "Add fee"}
      confirmFeature={editing ? "Editing fees" : "Adding fees"}
    >
      <FormGrid>
        <Field id="af_proj" label="Project" className="sm:col-span-2">
          <Select
            id="af_proj"
            options={projects.map((p) => p.name)}
            defaultValue={projects.find((p) => p.id === fee?.projectId)?.name}
          />
        </Field>
        <Field id="af_type" label="Fee type">
          <Select
            id="af_type"
            options={feeTypes}
            defaultValue={fee && feeTypes.includes(fee.name) ? fee.name : undefined}
          />
        </Field>
        <Field id="af_amt" label="Amount">
          <InputWithUnit
            id="af_amt"
            unit="₹"
            before
            inputMode="decimal"
            defaultValue={fee ? fee.amount.replace("₹", "") : "1,85,000"}
          />
        </Field>
        <Field id="af_due" label="Due date">
          <DatePicker id="af_due" defaultValue={fee ? fee.due : "05 Jan 2027"} />
        </Field>
        <Field id="af_st" label="Status">
          <Select id="af_st" options={["Pending", "Paid", "Overdue"]} defaultValue={fee?.status} />
        </Field>
        <Field id="af_paid" label="Paid on">
          <DatePicker id="af_paid" defaultValue={fee?.paidOn} />
        </Field>
        <Field id="af_rec" label="Receipt / challan no.">
          <Input id="af_rec" placeholder="e.g. DC-2026-1142" defaultValue={fee?.receipt} />
        </Field>
        <Field id="af_note" label="Note" className="sm:col-span-2">
          <Textarea id="af_note" rows={3} placeholder="Optional, e.g. paid by client directly" />
        </Field>
      </FormGrid>
    </FormDialog>
  );
}
