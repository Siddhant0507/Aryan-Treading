"use client";

import type { ReactNode } from "react";

import { DatePicker } from "@/components/kit/date-picker";
import { Field, FormGrid, Input, Select } from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { authorities, authorityById } from "@/lib/data/authorities";
import { projectById, type Project } from "@/lib/data/projects";

const fallback = () => projectById("sharma-residence")!;

/** 5.2 Edit client: client and project details used across the app. */
export function EditClientDialog({
  trigger,
  project = fallback(),
}: {
  trigger: ReactNode;
  project?: Project;
}) {
  const id = project.id;
  return (
    <FormDialog
      trigger={trigger}
      title="Edit client"
      width={640}
      confirmLabel="Save changes"
      confirmFeature="Editing clients"
    >
      <FormGrid>
        <Field id={`ec_proj_${id}`} label="Project name" className="sm:col-span-2">
          <Input id={`ec_proj_${id}`} defaultValue={project.name} />
        </Field>
        <Field id={`ec_name_${id}`} label="Client name">
          <Input id={`ec_name_${id}`} defaultValue={project.client} />
        </Field>
        <Field id={`ec_auth_${id}`} label="Authority">
          <Select
            id={`ec_auth_${id}`}
            options={authorities.map((a) => a.label)}
            defaultValue={authorityById(project.authority).label}
          />
        </Field>
        <Field id={`ec_phone_${id}`} label="Phone (WhatsApp)">
          <Input id={`ec_phone_${id}`} type="tel" defaultValue={project.clientPhone} />
        </Field>
        <Field id={`ec_email_${id}`} label="Email">
          <Input id={`ec_email_${id}`} type="email" defaultValue={project.clientEmail} />
        </Field>
        <Field id={`ec_loc_${id}`} label="Location">
          <Input id={`ec_loc_${id}`} defaultValue={project.location.replace(" · ", ", ")} />
        </Field>
        <Field id={`ec_ward_${id}`} label="Ward / zone">
          <Input id={`ec_ward_${id}`} defaultValue={project.ward} />
        </Field>
        <Field id={`ec_date_${id}`} label="Expected completion">
          <DatePicker id={`ec_date_${id}`} defaultValue={project.completion} />
        </Field>
        <Field id={`ec_lang_${id}`} label="Message language">
          <Select id={`ec_lang_${id}`} options={["English", "Marathi", "Hindi"]} />
        </Field>
      </FormGrid>
      <p className="m-0 text-[13px] text-ink-muted">
        Changes show everywhere: project tracker, client cards, messages and task lists.
      </p>
    </FormDialog>
  );
}

/** 5.3 Delete client: removes the client and their project everywhere. */
export function DeleteClientDialog({
  trigger,
  project,
}: {
  trigger: ReactNode;
  project: Project;
}) {
  return (
    <FormDialog
      trigger={trigger}
      title={`Delete ${project.client}?`}
      width={480}
      confirmLabel="Delete client"
      confirmFeature="Deleting clients"
      confirmVariant="danger"
    >
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        This removes the client and the project &quot;{project.name}&quot; from
        the approval tracker, checklists, fees and task lists. This can&apos;t be
        undone.
      </p>
    </FormDialog>
  );
}
