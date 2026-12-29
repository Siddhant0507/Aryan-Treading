"use client";

import type { ReactNode } from "react";

import { ImageIcon } from "@/components/icons";
import { DatePicker } from "@/components/kit/date-picker";
import {
  Field,
  FormGrid,
  InputWithUnit,
  Select,
  Textarea,
} from "@/components/kit/form";
import { ComingSoon } from "@/components/shared/coming-soon";
import { FormDialog } from "@/components/shared/form-dialog";
import { projects } from "@/lib/data/projects";
import { useToday } from "@/components/shared/today";
import { staff } from "@/lib/data/staff";
import { visitStages, type Visit } from "@/lib/data/visits";

/** 7.4 Log site visit (or edit one, when `visit` is given). */
export function LogVisitDialog({ trigger, visit }: { trigger: ReactNode; visit?: Visit }) {
  const editing = Boolean(visit);
  const today = useToday("short");
  return (
    <FormDialog
      trigger={trigger}
      title={editing ? "Edit site visit" : "Log site visit"}
      width={640}
      confirmLabel="Save visit"
      confirmFeature="Logging site visits"
    >
      <FormGrid>
        <Field id="lv_proj" label="Project">
          <Select
            id="lv_proj"
            options={projects.filter((p) => p.progress < 100).map((p) => p.name)}
            defaultValue={visit?.project ?? "Hinjewadi IT Park Phase 2"}
          />
        </Field>
        <Field id="lv_date" label="Visit date">
          <DatePicker id="lv_date" defaultValue={visit?.date ?? today} />
        </Field>
        <Field id="lv_staff" label="Visited by">
          <Select
            id="lv_staff"
            options={staff.map((s) => s.name)}
            defaultValue={staff.find((s) => s.id === (visit?.who ?? "rs"))?.name}
          />
        </Field>
        <Field id="lv_stage" label="Stage">
          <Select id="lv_stage" options={visitStages} defaultValue={visit?.stage} />
        </Field>
        <Field id="lv_obs" label="Observations" className="sm:col-span-2">
          <Textarea
            id="lv_obs"
            rows={3}
            placeholder="What was checked at site"
            defaultValue={visit?.observations}
          />
        </Field>
        <Field id="lv_iss" label="Issues found" className="sm:col-span-2">
          <Textarea id="lv_iss" rows={2} placeholder="Optional" defaultValue={visit?.issue} />
        </Field>
        <Field id="lv_pc" label="Construction complete">
          <InputWithUnit
            id="lv_pc"
            unit="%"
            inputMode="numeric"
            placeholder="e.g. 60"
            defaultValue={visit ? String(visit.complete) : undefined}
          />
        </Field>
        <Field id="lv_next" label="Next visit date">
          <DatePicker id="lv_next" defaultValue={visit?.next} />
        </Field>
      </FormGrid>
      <ComingSoon feature="Uploading progress photos">
        <button
          type="button"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-panel px-4 py-3 text-sm text-ink-body hover:bg-page"
        >
          <ImageIcon size={20} className="text-brand" />
          <b>Add progress photos</b>
          <span className="text-ink-muted">· JPG or PNG up to 5 MB</span>
        </button>
      </ComingSoon>
    </FormDialog>
  );
}
