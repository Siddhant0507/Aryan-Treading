"use client";

import type { ReactNode } from "react";

import { Note } from "@/components/kit/badges";
import {
  CheckRow,
  Field,
  FormGrid,
  Input,
  InputWithUnit,
  RadioCard,
  Select,
  Textarea,
} from "@/components/kit/form";
import { toneText } from "@/components/kit/tone";
import { FormDialog } from "@/components/shared/form-dialog";
import { authorities } from "@/lib/data/authorities";
import { stageUpdates } from "@/lib/data/projects";
import { useToday } from "@/components/shared/today";
import { staff } from "@/lib/data/staff";

const buildingUses = ["Residential", "Commercial", "Mixed use", "Industrial", "Institutional"];

/** 3.2 New project: client, site and the authority whose stages and checklist it follows. */
export function NewProjectDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <FormDialog
      trigger={trigger}
      title="New project"
      width={720}
      confirmLabel="Create project"
      confirmFeature="Creating projects"
    >
      <FormGrid>
        <Field id="np_name" label="Project name" className="sm:col-span-2">
          <Input id="np_name" placeholder="e.g. Joshi Residence, Ravet" />
        </Field>
        <fieldset className="m-0 border-0 p-0 sm:col-span-2">
          <legend className="mb-1.5 text-[13px] font-semibold text-ink-body">Authority</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {authorities.map((a, i) => (
              <RadioCard
                key={a.id}
                name="np_auth"
                value={a.id}
                defaultChecked={i === 0}
                tone={a.tone}
                titleClass={toneText[a.tone]}
                title={a.label}
                detail={a.fullName}
              />
            ))}
          </div>
          <p className="mt-2 mb-0 text-[12.5px] text-ink-muted">
            The approval stages, document checklist, forms and officer contacts
            follow the authority you pick.
          </p>
        </fieldset>
        <Field id="np_client" label="Client name">
          <Input id="np_client" placeholder="e.g. Mr. Vinod Joshi" />
        </Field>
        <Field id="np_phone" label="Client WhatsApp">
          <Input id="np_phone" type="tel" defaultValue="+91 " />
        </Field>
        <Field id="np_email" label="Client email">
          <Input id="np_email" type="email" placeholder="name@email.com" />
        </Field>
        <Field id="np_loc" label="Location / village">
          <Input id="np_loc" placeholder="e.g. Ravet" />
        </Field>
        <Field id="np_sno" label="Survey / CTS / Gat no.">
          <Input id="np_sno" placeholder="e.g. S. No. 88/3" />
        </Field>
        <Field id="np_ward" label="Ward / zone">
          <Input id="np_ward" placeholder="e.g. Ward D, PCMC" />
        </Field>
        <Field id="np_plot" label="Plot area">
          <InputWithUnit id="np_plot" unit="sq m" placeholder="e.g. 500" inputMode="decimal" />
        </Field>
        <Field id="np_date" label="Expected completion">
          <Input id="np_date" placeholder="DD MMM YYYY" />
        </Field>
        <Field id="np_lead" label="Project lead">
          <Select id="np_lead" options={staff.map((s) => s.name)} />
        </Field>
        <Field id="np_type" label="Building use">
          <Select id="np_type" options={buildingUses} />
        </Field>
        <CheckRow
          label="Send the client a welcome message on WhatsApp"
          className="sm:col-span-2"
        />
      </FormGrid>
    </FormDialog>
  );
}

/** 3.4 Update stage: mark the next step done, with date, reference and a note. */
export function UpdateStageDialog({
  trigger,
  projectName,
}: {
  trigger: ReactNode;
  projectName: string;
}) {
  const today = useToday("short");
  return (
    <FormDialog
      trigger={trigger}
      title="Update stage"
      description={`${projectName} · Building permission`}
      width={600}
      confirmLabel="Save update"
      confirmFeature="Updating stages"
    >
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">What happened</legend>
        {stageUpdates.map((u, i) => (
          <RadioCard
            key={u.title}
            name="us_step"
            value={u.title}
            defaultChecked={i === 0}
            title={u.title}
            detail={u.detail}
            className="items-center"
          />
        ))}
      </fieldset>
      <FormGrid>
        <Field id="us_date" label="Date">
          <Input id="us_date" defaultValue={today} />
        </Field>
        <Field id="us_ref" label="Reference / outward no.">
          <Input id="us_ref" placeholder="e.g. DR/NOC/2026/118" />
        </Field>
        <Field id="us_note" label="Note for the record" className="sm:col-span-2">
          <Textarea id="us_note" placeholder="Optional" rows={3} />
        </Field>
        <CheckRow label="Notify the client on WhatsApp" className="sm:col-span-2" />
      </FormGrid>
      <Note>
        💡 All required Stage 1 documents will be submitted after this. You can
        then confirm Building permission as approved.
      </Note>
    </FormDialog>
  );
}
