import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FormSelect } from "@/components/admin/form-select";
import {
  AdminMain,
  Breadcrumb,
  card,
  inputClass,
  labelClass,
  outlineButton,
  primaryButton,
} from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getProject,
  projectDetails,
  projects,
  stageTemplates,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata(
  props: PageProps<"/admin/projects/[id]/edit">,
): Promise<Metadata> {
  const { id } = await props.params;
  const project = getProject(id);
  return { title: project ? `Edit ${project.name}` : "Edit project" };
}

function Field({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

export default async function EditProjectPage(
  props: PageProps<"/admin/projects/[id]/edit">,
) {
  const { id } = await props.params;
  const project = getProject(id);
  if (!project) notFound();
  const detail = projectDetails[id];
  const [customer] = project.customer.split(" · ");
  const customerFull = project.customer.replace(" · ", ", ");
  const stages = stageTemplates[0].stages ?? [];
  const detailHref = `/admin/projects/${project.id}`;

  return (
    <AdminMain>
      <Breadcrumb
        items={[
          { label: "Projects", href: "/admin/projects" },
          { label: project.name, href: detailHref },
          { label: "Edit" },
        ]}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 text-[28px] font-bold sm:text-[34px]">
          Edit project
        </h1>
        <div className="flex gap-3">
          <Button asChild variant="outline" className={outlineButton}>
            <Link href={detailHref}>Cancel</Link>
          </Button>
          <ComingSoon feature="Editing projects">
            <Button className={primaryButton}>Save changes</Button>
          </ComingSoon>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          {/* Project details */}
          <section className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
            <h2 className="m-0 text-xl font-bold">Project details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="name" label="Project name" className="sm:col-span-2">
                <Input
                  id="name"
                  defaultValue={project.name}
                  className={inputClass}
                />
              </Field>
              <Field id="type" label="Type">
                <FormSelect
                  id="type"
                  options={[
                    "Metro",
                    "Infrastructure",
                    "Industrial",
                    "Commercial",
                  ]}
                  defaultValue={project.type}
                />
              </Field>
              <Field id="po" label="PO / contract no.">
                <Input
                  id="po"
                  defaultValue={detail?.po}
                  placeholder="e.g. PO 4520"
                  className={inputClass}
                />
              </Field>
              <Field id="start" label="Start date">
                <Input
                  id="start"
                  defaultValue={detail?.start}
                  placeholder="DD MMM YYYY"
                  className={inputClass}
                />
              </Field>
              <Field id="target" label="Target date">
                <Input
                  id="target"
                  defaultValue={project.due}
                  placeholder="DD MMM YYYY"
                  className={inputClass}
                />
              </Field>
              <Field id="steel" label="Total steel (t)">
                <Input
                  id="steel"
                  inputMode="decimal"
                  placeholder="e.g. 120"
                  className={inputClass}
                />
              </Field>
              <Field id="manager" label="Project manager">
                <FormSelect
                  id="manager"
                  options={["Vikram Singh", "Ramesh Patil"]}
                />
              </Field>
            </div>
            <Field id="description" label="Description">
              <Textarea
                id="description"
                rows={3}
                defaultValue={detail?.description}
                placeholder="What the contract covers"
                className="min-h-[86px] rounded-lg border-line-strong bg-white px-3 py-2.5 text-sm leading-normal md:text-sm"
              />
            </Field>
          </section>

          {/* Stages */}
          <section className={cn(card, "flex flex-col gap-3 p-5 sm:p-6")}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="m-0 text-xl font-bold">Stages</h2>
              <span className="text-[13px] text-ink-muted">
                Drag to reorder
              </span>
            </div>
            <Field id="template" label="Start from template">
              <FormSelect
                id="template"
                options={stageTemplates.map((t) => t.label)}
                className="w-full sm:w-[320px]"
              />
            </Field>
            <ul className="m-0 list-none p-0">
              {stages.map((stage, i) => (
                <li
                  key={stage}
                  className="flex min-h-11 items-center gap-3 border-b border-line-soft text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="cursor-grab font-bold text-line-dashed"
                  >
                    ⋮⋮
                  </span>
                  <span className="w-6 font-semibold text-ink-muted">
                    {i + 1}
                  </span>
                  <span className="flex-1">{stage}</span>
                </li>
              ))}
            </ul>
            <ComingSoon feature="Adding stages">
              <Button
                variant="outline"
                className={cn(outlineButton, "self-start border-dashed")}
              >
                + Add stage
              </Button>
            </ComingSoon>
          </section>
        </div>

        {/* Customer (stored for reference only) */}
        <aside className={cn(card, "flex min-w-0 flex-col gap-4 p-5 sm:p-6")}>
          <h2 className="m-0 text-xl font-bold">Customer</h2>
          <p className="m-0 text-[13px] leading-normal text-ink-muted">
            Contact details are kept with the project for reference.
          </p>
          <Field id="customer" label="Customer / company">
            <Input
              id="customer"
              defaultValue={detail ? customerFull : customer}
              className={inputClass}
            />
          </Field>
          <Field id="contact" label="Contact person">
            <Input
              id="contact"
              defaultValue={detail?.contactName}
              placeholder="e.g. Mr. Shinde"
              className={inputClass}
            />
          </Field>
          <Field id="phone" label="Phone number">
            <Input
              id="phone"
              type="tel"
              defaultValue="+91 "
              placeholder="with country code"
              className={inputClass}
            />
          </Field>
          <Field id="email" label="Email">
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              className={inputClass}
            />
          </Field>
        </aside>
      </div>
    </AdminMain>
  );
}
