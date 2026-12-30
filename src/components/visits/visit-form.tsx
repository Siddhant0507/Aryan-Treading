"use client";

import Link from "next/link";
import { Suspense, use, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { createVisit, deleteVisit, updateVisit } from "@/app/visit-actions";
import { buttonClass } from "@/components/kit/buttons";
import { DatePicker } from "@/components/kit/date-picker";
import { Dropdown } from "@/components/kit/dropdown";
import { Field, FormGrid, InputWithUnit, Textarea } from "@/components/kit/form";
import { ActionDialog } from "@/components/shared/action-dialog";
import { useToday } from "@/components/shared/today";
import { useWorkspace } from "@/components/shared/workspace";
import { PhotoField } from "@/components/visits/photo-field";
import type { ActionResult } from "@/lib/auth-rules";
import { visitStages, type SavedVisit, type VisitOptions } from "@/lib/visit-options";

type Options = Promise<VisitOptions>;

function ProjectAndPerson({ options, visit: v }: { options: Options; visit?: SavedVisit }) {
  const { admin } = useWorkspace();
  const { projects, people } = use(options);
  // Keep the saved person in the list even when their login is no longer active.
  const listed = people ?? [];
  const everyone = v?.who && !listed.some((p) => p.id === v.who!.id) ? [...listed, v.who] : listed;
  return (
    <>
      <Field id="lv_proj" label="Project">
        <Dropdown
          id="lv_proj"
          name="project_id"
          placeholder={
            !projects
              ? "Could not load projects"
              : projects.length === 0
                ? "No projects added yet"
                : "Choose a project"
          }
          disabled={!projects?.length}
          defaultValue={v?.project.id}
          options={(projects ?? []).map((p) => ({ value: p.id, label: p.name }))}
        />
      </Field>
      {admin && (
        <Field id="lv_who" label="Visited by">
          <Dropdown
            id="lv_who"
            name="visited_by"
            placeholder={people ? "Choose who visited" : "Could not load staff"}
            disabled={everyone.length === 0}
            defaultValue={v?.who?.id}
            options={everyone.map((p) => ({ value: p.id, label: p.name }))}
          />
        </Field>
      )}
    </>
  );
}

/** The fields shared by the popup and the staff page. */
function VisitFields({ options, visit: v }: { options: Options; visit?: SavedVisit }) {
  const today = useToday("short");
  return (
    <FormGrid>
      <Suspense
        fallback={
          <Field id="lv_proj" label="Project">
            <Dropdown id="lv_proj" options={[]} placeholder="Loading projects…" disabled />
          </Field>
        }
      >
        <ProjectAndPerson options={options} visit={v} />
      </Suspense>
      <Field id="lv_date" label="Visit date">
        <DatePicker id="lv_date" name="visited_on" defaultValue={v?.date ?? today} />
      </Field>
      <Field id="lv_stage" label="Stage">
        <Dropdown
          id="lv_stage"
          name="stage"
          placeholder="Choose a stage"
          defaultValue={v?.stage}
          options={visitStages.map((s) => ({ value: s, label: s }))}
        />
      </Field>
      <Field id="lv_obs" label="Observations" className="sm:col-span-2">
        <Textarea
          id="lv_obs"
          name="observations"
          rows={3}
          required
          maxLength={4000}
          placeholder="What was checked at site"
          defaultValue={v?.observations}
        />
      </Field>
      <Field id="lv_iss" label="Issues found" className="sm:col-span-2">
        <Textarea
          id="lv_iss"
          name="issues"
          rows={2}
          maxLength={4000}
          placeholder="Optional"
          defaultValue={v?.issues ?? ""}
        />
      </Field>
      <Field id="lv_pc" label="Construction complete">
        <InputWithUnit
          id="lv_pc"
          name="complete"
          unit="%"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Optional, e.g. 60"
          defaultValue={v?.complete ?? ""}
        />
      </Field>
      <Field id="lv_next" label="Next visit date">
        <DatePicker id="lv_next" name="next_visit_on" placeholder="Optional" defaultValue={v?.next ?? ""} />
      </Field>
      <PhotoField saved={v?.photos} />
    </FormGrid>
  );
}

/** 7.4 Log a site visit, or edit the one given. */
export function VisitDialog({
  trigger,
  options,
  visit,
}: {
  trigger: ReactNode;
  options: Options;
  visit?: SavedVisit;
}) {
  return (
    <ActionDialog
      trigger={trigger}
      title={visit ? "Edit site visit" : "Log site visit"}
      width={640}
      confirmLabel="Save visit"
      action={visit ? updateVisit : createVisit}
    >
      {visit && <input type="hidden" name="visit_id" value={visit.id} />}
      <VisitFields options={options} visit={visit} />
    </ActionDialog>
  );
}

export function DeleteVisitDialog({ trigger, visit: v }: { trigger: ReactNode; visit: SavedVisit }) {
  return (
    <ActionDialog
      trigger={trigger}
      title="Delete this visit?"
      width={480}
      confirmLabel="Delete visit"
      confirmVariant="danger"
      pendingLabel="Deleting…"
      action={deleteVisit}
    >
      <input type="hidden" name="visit_id" value={v.id} />
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        The {v.date} visit to {v.project.name}, with its photos, will be removed. This can&apos;t be
        undone.
      </p>
    </ActionDialog>
  );
}

/** 12.3 The same form as a page, for logging a visit from a phone. */
export function LogVisitForm({ options }: { options: Options }) {
  const { paths } = useWorkspace();
  const today = useToday("short");
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const form = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      const next = await createVisit(form).catch(() => ({
        error: "Something went wrong. Please try again.",
      }));
      startTransition(() => setResult(next));
    });
  };

  if (result && "success" in result) {
    return (
      <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4">
        <p role="status" className="m-0 text-sm">
          {result.success}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link href={paths.visits} className={buttonClass("primary")}>
            See site visits
          </Link>
          <button type="button" className={buttonClass("outline")} onClick={() => setResult(null)}>
            Log another
          </button>
        </div>
      </section>
    );
  }
  // The date fields need today's date, which only the browser knows.
  if (!today) {
    return (
      <p className="m-0 rounded-xl border border-line bg-white p-4 text-sm text-ink-muted">
        Loading the form…
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <section className="rounded-xl border border-line bg-white p-4">
        <VisitFields options={options} />
      </section>
      {result && (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {result.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full")}>
        {pending ? "Saving…" : "Save visit"}
      </button>
    </form>
  );
}
