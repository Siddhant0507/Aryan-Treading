import type { Metadata } from "next";
import Link from "next/link";

import { FormSelect } from "@/components/admin/form-select";
import { EmployeeBar } from "@/components/employee/employee-header";
import { ComingSoon } from "@/components/shared/coming-soon";
import { DialogField as Field } from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { myProfile } from "@/lib/employee-data";

export const metadata: Metadata = { title: "Edit profile" };

const inputClass =
  "h-11 w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm placeholder:text-ink-muted/80";

export default function EditProfilePage() {
  const p = myProfile;
  return (
    <>
      <EmployeeBar title="Edit profile" backHref="/app/profile" />
      <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 lg:py-8">
        <section className="flex flex-col items-center gap-3 rounded-xl border border-line bg-white p-5">
          <div
            role="img"
            aria-label="Profile photo"
            className="flex size-[104px] items-center justify-center rounded-full bg-info-soft text-xs text-info"
          >
            Photo
          </div>
          <ComingSoon feature="Photo upload">
            <Button
              variant="outline"
              className="h-11 rounded-lg border-line-strong bg-white px-[18px] text-sm font-semibold text-ink hover:bg-page hover:text-ink"
            >
              Change photo
            </Button>
          </ComingSoon>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-line bg-white p-4">
          <Field id="ep-name" label="Full name">
            <Input id="ep-name" defaultValue={p.name} className={inputClass} />
          </Field>
          <Field id="ep-mobile" label="Mobile">
            <Input
              id="ep-mobile"
              type="tel"
              defaultValue={p.mobile}
              className={inputClass}
            />
          </Field>
          <Field id="ep-email" label="Email">
            <Input
              id="ep-email"
              type="email"
              defaultValue={p.email}
              className={inputClass}
            />
          </Field>
          <Field id="ep-ec-name" label="Emergency contact name">
            <Input
              id="ep-ec-name"
              placeholder="e.g. Sunita Patil"
              className={inputClass}
            />
          </Field>
          <Field id="ep-ec-phone" label="Emergency contact number">
            <Input
              id="ep-ec-phone"
              type="tel"
              defaultValue="+91 "
              className={inputClass}
            />
          </Field>
          <Field id="ep-language" label="App language">
            <FormSelect
              id="ep-language"
              options={["English", "हिन्दी (Hindi)", "मराठी (Marathi)"]}
            />
          </Field>
          <p className="m-0 text-[13px] text-ink-muted">
            Designation, department and employee ID are set by your admin.
          </p>
        </section>

        <ComingSoon feature="Editing your profile">
          <Button className="h-12 w-full rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-hover">
            Save changes
          </Button>
        </ComingSoon>
        <Button
          asChild
          variant="outline"
          className="h-12 w-full rounded-lg border-line-strong bg-white text-sm font-semibold text-ink hover:bg-page hover:text-ink"
        >
          <Link href="/app/profile">Cancel</Link>
        </Button>
      </main>
    </>
  );
}
