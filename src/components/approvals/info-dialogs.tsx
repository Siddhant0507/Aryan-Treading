"use client";

import { useState, type ReactNode } from "react";

import { ImageIcon, PrintIcon, TrashIcon } from "@/components/icons";
import { buttonClass, chipClass } from "@/components/kit/buttons";
import { CheckRow, Input, Select } from "@/components/kit/form";
import { SitePicture, type PictureKind } from "@/components/kit/illustrations";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { ComingSoon } from "@/components/shared/coming-soon";
import { useWorkspace } from "@/components/shared/workspace";
import { DialogClose, FormDialog } from "@/components/shared/form-dialog";
import { authorities, type AuthorityId } from "@/lib/data/authorities";
import Link from "next/link";

/** 3.5 Authority guide: office, forms, officers, fees and timeline by stage, per authority. */
export function AuthorityGuideDialog({
  trigger,
  initial = "pcmc",
  open,
  onOpenChange,
}: {
  trigger?: ReactNode;
  initial?: AuthorityId;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [tab, setTab] = useState<AuthorityId>(initial);
  const a = authorities.find((x) => x.id === tab)!;

  return (
    <FormDialog
      trigger={trigger}
      open={open}
      onOpenChange={onOpenChange}
      title="Authority guide"
      description="Office, forms, officers, fees and timeline by stage"
      width={920}
      footer={<DialogClose className={buttonClass("outline")}>Close</DialogClose>}
    >
      <div role="tablist" aria-label="Authority" className="flex flex-wrap gap-2">
        {authorities.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === tab}
            onClick={() => setTab(x.id)}
            className={chipClass(x.id === tab)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={a.label} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 text-[13.5px] leading-relaxed sm:grid-cols-2">
          <div>
            <b>Office</b>
            <br />
            {a.office}
            <br />
            {a.contact}
          </div>
          <div>
            <b>Jurisdiction</b>
            <br />
            {a.jurisdiction}
          </div>
        </div>
        <TableScroll>
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                {["Stage", "Forms", "Officer to contact", "Fees", "Timeline (estimate)"].map(
                  (h) => (
                    <th key={h} className={thClass}>
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {a.stages.map((s) => (
                <tr key={s.stage}>
                  <td className={tdClass}>
                    <b>{s.stage}</b>
                  </td>
                  <td className={tdClass}>{s.forms}</td>
                  <td className={tdClass}>{s.officer}</td>
                  <td className={tdClass}>{s.fees}</td>
                  <td className={tdClass}>{s.timeline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        <div>
          <h3 className="mt-0 mb-1.5 text-base">Procedure to follow</h3>
          <ol className="m-0 pl-5 text-[13.5px] leading-[1.8]">
            {a.procedure.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </div>
        <p className="m-0 text-[12.5px] text-warn">
          Sample details. Confirm addresses, forms and fees with the authority
          before you rely on them.
        </p>
      </div>
    </FormDialog>
  );
}

const categories = ["Google Map", "DP plan", "Site photo", "Other"];

export const projectImages: { kind: PictureKind; title: string; category: string }[] = [
  { kind: "map", title: "Site location, Wakad", category: "Google Map" },
  { kind: "dp", title: "DP plan extract, R2 zone", category: "DP plan" },
  { kind: "site", title: "Existing site, 20 Dec", category: "Site photo" },
];

/** 3.6 Images: upload Google Map screenshots, DP plans and site photos for the report. */
export function ImagesDialog({
  trigger,
  projectName,
  reportHref,
}: {
  trigger: ReactNode;
  projectName: string;
  reportHref: string;
}) {
  const { admin } = useWorkspace();
  return (
    <FormDialog
      trigger={trigger}
      title="Images"
      description={`${projectName} · ${projectImages.length} images`}
      width={860}
      footer={
        <>
          <DialogClose className={buttonClass("outline")}>Close</DialogClose>
          <Link href={reportHref} className={buttonClass("primary")}>
            <PrintIcon size={16} />
            Print report with images
          </Link>
        </>
      }
    >
      <div className="rounded-xl border-2 border-dashed border-line-strong bg-panel p-[22px] text-center text-sm text-ink-body">
        <ImageIcon size={28} className="mx-auto text-brand" />
        <div className="mt-1.5 font-semibold">
          Drop images here or{" "}
          <ComingSoon feature="Uploading images">
            <button type="button" className="font-semibold text-brand-hover underline">
              browse
            </button>
          </ComingSoon>
        </div>
        <div className="text-[12.5px] text-ink-muted">
          JPG, PNG or WebP up to 5 MB · Google Map screenshots, DP plans, site photos
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {projectImages.map((img) => (
          <figure key={img.title} className="relative m-0 rounded-[10px] border border-line p-2">
            <SitePicture kind={img.kind} label={img.title} />
            {admin && (
              <ComingSoon feature="Deleting images">
                <button
                  type="button"
                  aria-label={`Delete ${img.title}`}
                  className="absolute top-3.5 right-3.5 flex size-8 items-center justify-center rounded-lg bg-white/90 text-danger hover:bg-white"
                >
                  <TrashIcon size={16} />
                </button>
              </ComingSoon>
            )}
            <figcaption className="mt-2 flex flex-col gap-1.5">
              <Input aria-label="Image title" defaultValue={img.title} className="h-9 text-[13px]" />
              <Select
                aria-label="Category"
                options={categories}
                defaultValue={img.category}
                className="h-9 text-[13px]"
              />
            </figcaption>
          </figure>
        ))}
      </div>
      <CheckRow label="Include these images in the printed client report" />
    </FormDialog>
  );
}
