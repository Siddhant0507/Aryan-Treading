import type { Metadata } from "next";

import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Field, InputWithUnit, Select, Textarea } from "@/components/kit/form";
import { SitePicture } from "@/components/kit/illustrations";
import { ComingSoon } from "@/components/shared/coming-soon";
import { StaffBody, StaffTopBar } from "@/components/staff-app/staff-shell";
import { projects } from "@/lib/data/projects";
import { visitStages } from "@/lib/data/visits";

export const metadata: Metadata = { title: "Log site visit" };

/** 12.3 Log a site visit from the phone. */
export default function StaffLogVisitPage() {
  const active = projects.filter((p) => p.progress < 100);
  return (
    <>
      <StaffTopBar title="Log site visit" desktopTitle />
      <StaffBody>
        <section className="flex flex-col gap-3.5 rounded-xl border border-line bg-white p-4">
          <Field id="sv_proj" label="Project">
            <Select id="sv_proj" options={active.map((p) => p.name)} />
          </Field>
          <Field id="sv_stage" label="Stage">
            <Select id="sv_stage" options={visitStages} />
          </Field>
          <Field id="sv_obs" label="Observations">
            <Textarea id="sv_obs" placeholder="What did you check?" rows={4} />
          </Field>
          <Field id="sv_iss" label="Issues">
            <Textarea id="sv_iss" placeholder="Optional" />
          </Field>
          <Field id="sv_pc" label="Construction complete">
            <InputWithUnit id="sv_pc" unit="%" inputMode="numeric" placeholder="e.g. 60" />
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <SitePicture kind="site" label="Photo 1" />
            <SitePicture kind="site" label="Photo 2" />
            <ComingSoon feature="Adding photos">
              <button
                type="button"
                className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-line-strong text-[12.5px] text-ink-body hover:bg-page"
              >
                <PlusIcon size={20} />
                Photo
              </button>
            </ComingSoon>
          </div>
        </section>
        <ComingSoon feature="Saving site visits">
          <button type="button" className={buttonClass("primary", "lg", "w-full")}>
            Save visit
          </button>
        </ComingSoon>
      </StaffBody>
    </>
  );
}
