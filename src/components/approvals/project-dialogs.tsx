"use client";

import type { ReactNode } from "react";

import {
  createProject,
  deleteProject,
  updateProject,
  updateProjectStage,
} from "@/app/project-actions";
import { ProjectLeadField } from "@/components/approvals/project-lead-field";
import { ProjectStageFields } from "@/components/approvals/project-stage-fields";
import { Note } from "@/components/kit/badges";
import { Dropdown } from "@/components/kit/dropdown";
import { DatePicker } from "@/components/kit/date-picker";
import {
  CheckRow,
  Field,
  FormGrid,
  Input,
  InputWithUnit,
  RadioCard,
  Textarea,
} from "@/components/kit/form";
import { toneText } from "@/components/kit/tone";
import { ActionDialog } from "@/components/shared/action-dialog";
import { FormDialog } from "@/components/shared/form-dialog";
import { authorities } from "@/lib/data/authorities";
import { stageUpdates } from "@/lib/data/projects";
import {
  buildingUses,
  currentStage,
  projectStatuses,
  type ProjectUpdateKind,
} from "@/lib/project-options";
import type { SavedProject } from "@/lib/projects";
import { useToday } from "@/components/shared/today";

/** The fields New project and Edit project share, inside a FormGrid. */
function ProjectFields({ id, project: p }: { id: string; project?: SavedProject }) {
  return (
    <>
      <Field id={`${id}_name`} label="Project name" className="sm:col-span-2">
        <Input id={`${id}_name`} name="name" maxLength={200} required defaultValue={p?.name} placeholder="e.g. Joshi Residence, Ravet" />
      </Field>
      <fieldset className="m-0 border-0 p-0 sm:col-span-2">
        <legend className="mb-1.5 text-[13px] font-semibold text-ink-body">Authority</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {authorities.map((a, i) => (
            <RadioCard
              key={a.id}
              name="authority"
              value={a.id}
              defaultChecked={p ? a.id === p.authority : i === 0}
              tone={a.tone}
              titleClass={toneText[a.tone]}
              title={a.label}
              detail={a.fullName}
            />
          ))}
        </div>
        <p className="mt-2 mb-0 text-[12.5px] text-ink-muted">
          {p
            ? "Changing the authority swaps the checklist and forms for the new stages."
            : "The approval stages, document checklist, forms and officer contacts follow the authority you pick."}
        </p>
      </fieldset>
      <Field id={`${id}_client`} label="Client name">
        <Input id={`${id}_client`} name="client_name" maxLength={200} required defaultValue={p?.client} placeholder="e.g. Mr. Vinod Joshi" />
      </Field>
      <Field id={`${id}_phone`} label="Client WhatsApp">
        <Input id={`${id}_phone`} name="client_phone" type="tel" autoComplete="off" defaultValue={p?.clientPhone ?? "+91 "} />
      </Field>
      <Field id={`${id}_email`} label="Client email">
        <Input id={`${id}_email`} name="client_email" type="email" defaultValue={p?.clientEmail ?? ""} autoComplete="off" maxLength={200} placeholder="name@email.com" />
      </Field>
      <Field id={`${id}_loc`} label="Location / village">
        <Input id={`${id}_loc`} name="location" defaultValue={p?.location ?? ""} maxLength={200} placeholder="e.g. Ravet" />
      </Field>
      <Field id={`${id}_sno`} label="Survey / CTS / Gat no.">
        <Input id={`${id}_sno`} name="survey_no" defaultValue={p?.surveyNo ?? ""} maxLength={200} placeholder="e.g. S. No. 88/3" />
      </Field>
      <Field id={`${id}_ward`} label="Ward / zone">
        <Input id={`${id}_ward`} name="ward" defaultValue={p?.ward ?? ""} maxLength={200} placeholder="e.g. Ward D, PCMC" />
      </Field>
      <Field id={`${id}_plot`} label="Plot area">
        <InputWithUnit
          id={`${id}_plot`}
          name="plot_area"
          defaultValue={p?.plotArea ?? ""}
          unit="sq m"
          placeholder="e.g. 500"
          inputMode="decimal"
        />
      </Field>
      <Field id={`${id}_date`} label="Expected completion">
        <DatePicker id={`${id}_date`} name="expected_completion" defaultValue={p?.completion ?? ""} />
      </Field>
      <ProjectLeadField
        id={`${id}_lead`}
        current={p?.leadId ? { id: p.leadId, name: p.lead ?? "Current lead" } : undefined}
      />
      <Field id={`${id}_type`} label="Building use">
        <Dropdown
          id={`${id}_type`}
          name="building_use"
          defaultValue={p?.buildingUse ?? buildingUses[0]}
          options={buildingUses.map((u) => ({ value: u, label: u }))}
        />
      </Field>
    </>
  );
}

/** 3.3 New project: client, site and the authority whose stages and checklist it follows. */
export function NewProjectDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <ActionDialog
      trigger={trigger}
      title="New project"
      width={720}
      confirmLabel="Create project"
      action={createProject}
    >
      <FormGrid>
        <ProjectFields id="np" />
        <ProjectStageFields />
        <CheckRow
          label="Send the client a welcome message on WhatsApp (coming soon)"
          defaultChecked={false}
          disabled
          className="sm:col-span-2"
        />
      </FormGrid>
    </ActionDialog>
  );
}

type PopupProps = {
  project: SavedProject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** 3.4 Edit project: the New project fields plus status and floors. */
export function EditProjectDialog({ project: p, ...popup }: PopupProps) {
  return (
    <ActionDialog
      {...popup}
      title="Edit project"
      description={`${p.name} · created ${p.created}`}
      width={720}
      confirmLabel="Save changes"
      action={updateProject}
    >
      <input type="hidden" name="project_id" value={p.id} />
      <FormGrid>
        <ProjectFields id="ep" project={p} />
        <Field id="ep_status" label="Project status">
          <Dropdown id="ep_status" name="status" defaultValue={p.status} options={projectStatuses} />
        </Field>
        <Field id="ep_floors" label="Floors">
          <Input
            id="ep_floors"
            name="floors"
            maxLength={200}
            defaultValue={p.floors ?? ""}
            placeholder="e.g. G+3"
          />
        </Field>
        <ProjectStageFields project={p} />
        <CheckRow
          label="Tell the client on WhatsApp that their details changed (coming soon)"
          defaultChecked={false}
          disabled
          className="sm:col-span-2"
        />
      </FormGrid>
    </ActionDialog>
  );
}

/** 3.5 Delete project: asks for its name first. */
export function DeleteProjectDialog({
  project: p,
  onEdit,
  onDeleted,
  ...popup
}: PopupProps & { onEdit: () => void; onDeleted: () => void }) {
  return (
    <ActionDialog
      {...popup}
      title={`Delete ${p.name}?`}
      width={520}
      confirmLabel="Delete project"
      confirmVariant="danger"
      pendingLabel="Deleting…"
      action={deleteProject}
      onSuccess={onDeleted}
    >
      <input type="hidden" name="project_id" value={p.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        This removes the project with its client and site details and its stage history. This
        can&apos;t be undone.
      </p>
      <Note>
        Only finished or paused? Use{" "}
        <button type="button" onClick={onEdit} className="font-semibold underline">
          Edit project
        </button>{" "}
        and set the status to Completed or On hold instead.
      </Note>
      <Field id="dp_conf" label="Type the project name to confirm">
        <Input id="dp_conf" name="confirm_name" required autoComplete="off" placeholder={p.name} />
      </Field>
    </ActionDialog>
  );
}

/** 3.8 Update stage of a saved project: start or approve it, pause, resume or add a dated note. */
export function UpdateProjectStageDialog({
  project: p,
  trigger,
  ...popup
}: Omit<PopupProps, "open" | "onOpenChange"> &
  Partial<PopupProps> & { trigger?: ReactNode }) {
  const today = useToday("short");
  const stage = currentStage(p.stages);
  const next = currentStage(p.stages.filter((s) => s.key !== stage?.key));
  const choices: { kind: ProjectUpdateKind; title: string; detail: string }[] = [
    { kind: "note", title: "Progress in this stage", detail: "Adds a dated note to the approval track" },
  ];
  if (stage?.status === "not_started") {
    choices.push({ kind: "started", title: `${stage.name} started`, detail: "Marks the stage as in progress" });
  }
  if (stage) {
    choices.push({
      kind: "approved",
      title: `${stage.name} approved`,
      detail: next ? `Opens the next stage, ${next.name}` : "Marks the project as completed",
    });
  }
  choices.push(
    p.status === "active"
      ? { kind: "hold", title: "Put project on hold", detail: "Shows amber in the project list" }
      : { kind: "resume", title: "Make the project active again", detail: "Work carries on from this stage" },
  );
  return (
    <ActionDialog
      {...popup}
      trigger={trigger}
      title="Update stage"
      description={`${p.name} · ${stage?.name ?? "All stages approved"}`}
      width={600}
      confirmLabel="Save update"
      action={updateProjectStage}
    >
      <input type="hidden" name="project_id" value={p.id} />
      <input type="hidden" name="stage_key" value={stage?.key ?? ""} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">What happened</legend>
        {choices.map((u, i) => (
          <RadioCard
            key={u.kind}
            name="kind"
            value={u.kind}
            defaultChecked={i === 0}
            title={u.title}
            detail={u.detail}
            className="items-center"
          />
        ))}
      </fieldset>
      <FormGrid>
        <Field id="ps_date" label="Date">
          <DatePicker id="ps_date" name="happened_on" defaultValue={today} />
        </Field>
        <Field id="ps_ref" label="Reference / outward no.">
          <Input id="ps_ref" name="reference" maxLength={200} placeholder="e.g. DR/NOC/2026/118" />
        </Field>
        <Field id="ps_note" label="Note for the record" className="sm:col-span-2">
          <Textarea
            id="ps_note"
            name="note"
            maxLength={2000}
            rows={3}
            placeholder="e.g. Water NOC received. Needed for progress, optional otherwise."
          />
        </Field>
        <CheckRow
          label="Notify the client on WhatsApp (coming soon)"
          defaultChecked={false}
          disabled
          className="sm:col-span-2"
        />
      </FormGrid>
    </ActionDialog>
  );
}

/** Update stage for the sample projects: mark the next step done, with date, reference and a note. */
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
          <DatePicker id="us_date" defaultValue={today} />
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
