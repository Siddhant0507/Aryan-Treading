"use client";

import type { ReactNode } from "react";

import { Card } from "@/components/kit/card";
import { Field, Input, InputWithUnit, Select } from "@/components/kit/form";
import {
  cityClasses,
  grouped,
  num,
  plotTypes,
  regimes,
  roadWidths,
  SQFT_PER_SQM,
  zones,
  type FeasibilityInputs,
  type NumericField,
} from "@/lib/feasibility";
import { cn } from "@/lib/utils";

type Set = (patch: Partial<FeasibilityInputs>) => void;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="m-0 text-base">{title}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

/** A numeric input with its unit, bound to one field. */
function NumberField({
  field,
  label,
  unit,
  values,
  set,
}: {
  field: NumericField;
  label: string;
  unit?: string;
  values: FeasibilityInputs;
  set: Set;
}) {
  const id = `fz_${field}`;
  const props = {
    id,
    inputMode: "decimal" as const,
    value: values[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [field]: e.target.value }),
  };
  return (
    <Field id={id} label={label}>
      {unit ? <InputWithUnit unit={unit} className={unit.length > 4 ? "pr-[72px]" : undefined} {...props} /> : <Input {...props} />}
    </Field>
  );
}

function Choice({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field id={id} label={label}>
      <Select id={id} options={options} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

/** 11.1 Left column: every input of the calculation. */
export function FeasibilityForm({ values: v, set }: { values: FeasibilityInputs; set: Set }) {
  const n = (field: NumericField, label: string, unit?: string) => (
    <NumberField field={field} label={label} unit={unit} values={v} set={set} />
  );
  return (
    <Card className="flex flex-col gap-4 p-4 sm:p-[22px]">
      <Field id="fz_client" label="Client / project">
        <Input id="fz_client" value={v.client} onChange={(e) => set({ client: e.target.value })} />
      </Field>

      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-1.5 text-[13px] font-semibold text-ink-body">Regulation regime</legend>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {regimes.map((r) => (
            <label
              key={r}
              className={cn(
                "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border bg-white px-1 text-center text-[13px] font-semibold",
                v.regime === r ? "border-2 border-navy bg-[#EEF1F5]" : "border-line-strong",
              )}
            >
              <input
                type="radio"
                name="fz_reg"
                checked={v.regime === r}
                onChange={() => set({ regime: r })}
                className="accent-navy"
              />
              {r}
            </label>
          ))}
        </div>
        <p className="mt-1.5 mb-0 text-[12.5px] text-ink-muted">
          Picking a regime fills the FSI by road width, TDR and paid FSI limits and fee rates. You
          can change any value.
        </p>
      </fieldset>

      <Group title="Plot">
        {n("plotSqm", "Plot area", "sq m")}
        <Field id="fz_sqft" label="Plot area">
          <InputWithUnit
            id="fz_sqft"
            unit="sq ft"
            inputMode="decimal"
            value={grouped(num(v.plotSqm) * SQFT_PER_SQM)}
            onChange={(e) => set({ plotSqm: grouped(num(e.target.value) / SQFT_PER_SQM) })}
          />
        </Field>
        <Choice id="fz_road" label="Road width" options={roadWidths} value={v.road} onChange={(road) => set({ road })} />
        <Choice id="fz_zone" label="Zone" options={zones} value={v.zone} onChange={(zone) => set({ zone })} />
        <Choice id="fz_type" label="Plot type" options={plotTypes} value={v.plotType} onChange={(plotType) => set({ plotType })} />
        <Choice id="fz_cat" label="City class" options={cityClasses} value={v.cityClass} onChange={(cityClass) => set({ cityClass })} />
      </Group>

      <Group title="Deductions">
        {n("dpRoad", "DP road / setback area", "sq m")}
        {n("reservation", "Reservation area", "sq m")}
      </Group>

      <Group title="FSI components">
        {n("basicFsi", "Basic FSI")}
        {n("paidFsi", "Paid (premium) FSI")}
        {n("tdrFsi", "TDR loadable")}
        {n("ancillaryPct", "Ancillary FSI", "%")}
      </Group>

      <Group title="Costs and rates">
        {n("constructionRate", "Construction rate", "₹/sq ft")}
        {n("saleRate", "Sale rate", "₹/sq ft")}
        {n("landCostL", "Land cost", "₹ L")}
        {n("saleablePct", "Saleable area", "% BUA")}
        {n("tdrRate", "TDR purchase rate", "₹/sq m")}
        {n("targetMargin", "Target margin", "%")}
      </Group>

      <Group title="Statutory fee rates">
        {n("scrutinyRate", "Scrutiny", "₹/sq m")}
        {n("devRate", "Development charges", "₹/sq m")}
        {n("premiumRate", "Premium FSI rate", "₹/sq m")}
        {n("ancillaryRate", "Ancillary premium", "₹/sq m")}
        {n("cessPct", "Labour cess", "%")}
        {n("otherL", "Other fees", "₹ L")}
      </Group>
    </Card>
  );
}
