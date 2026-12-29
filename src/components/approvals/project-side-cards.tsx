"use client";

import Link from "next/link";

import { ImagesDialog, projectImages } from "@/components/approvals/info-dialogs";
import { EditClientDialog } from "@/components/clients/client-dialogs";
import {
  EmailUpdateDialog,
  WhatsAppUpdateDialog,
} from "@/components/clients/client-update-dialogs";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { MailIcon, PrintIcon, WhatsAppIcon } from "@/components/icons";
import { Avatar, Pill } from "@/components/kit/badges";
import { buttonClass, linkClass } from "@/components/kit/buttons";
import { SectionCard } from "@/components/kit/card";
import { SitePicture } from "@/components/kit/illustrations";
import { useWorkspace } from "@/components/shared/workspace";
import { Bar } from "@/components/kit/progress";
import { feeStatusTone, feesFor } from "@/lib/data/fees";
import type { Project } from "@/lib/data/projects";
import { staffById } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

/** Right column of the project page: client, checklist, fees, images and team. */
export function ProjectSideCards({ project }: { project: Project }) {
  const fees = feesFor(project.id);
  const { paths, admin } = useWorkspace();
  const reportHref = paths.report(project.id);
  const checklistHref = paths.checklist(project.id);
  const stage1Done = Math.round((project.docs.done / project.docs.total) * 100);

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Client"
        actions={
          admin && (
            <EditClientDialog
              trigger={
                <button type="button" className={linkClass}>
                  Edit
                </button>
              }
            />
          )
        }
      >
        <div className="text-[15px] font-semibold">{project.client}</div>
        <div className="text-[13.5px] leading-[1.7] text-ink-muted">
          {project.clientPhone} · {project.clientEmail}
          <br />
          Last update sent {project.lastUpdate}
        </div>
        <div className="mt-3.5 flex flex-col gap-2">
          <WhatsAppUpdateDialog
            project={project}
            trigger={
              <button type="button" className={buttonClass("whatsapp")}>
                <WhatsAppIcon size={16} />
                Send WhatsApp update
              </button>
            }
          />
          <EmailUpdateDialog
            project={project}
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <MailIcon size={16} />
                Send email update
              </button>
            }
          />
          <Link href={reportHref} className={buttonClass("outline")}>
            <PrintIcon size={16} />
            PDF status report
          </Link>
        </div>
      </SectionCard>

      <SectionCard
        title="Document checklist"
        actions={
          <Link href={checklistHref} className={linkClass}>
            Open
          </Link>
        }
      >
        {(["Building permission", "Plinth checking", "Occupancy certificate"] as const).map(
          (name, i) => {
            const state = project.stages[i];
            const value = state === "done" ? 100 : i === 0 || state !== "idle" ? stage1Done : 0;
            const label =
              state === "idle"
                ? "Locked"
                : state === "done"
                  ? "All submitted"
                  : `${project.docs.done} of ${project.docs.total} · ${project.docs.missing} missing`;
            return (
              <Link
                key={name}
                href={checklistHref}
                className="block py-2 text-ink no-underline hover:text-ink"
              >
                <div className="mb-[5px] flex justify-between gap-3 text-[13.5px]">
                  <span>
                    Stage {i + 1} · {name}
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      state === "idle" || state === "done"
                        ? "text-ink-muted"
                        : project.docs.missing > 0
                          ? "text-danger"
                          : "text-success",
                    )}
                  >
                    {label}
                  </span>
                </div>
                <Bar value={value} height={5} label={`Stage ${i + 1} documents`} />
              </Link>
            );
          },
        )}
      </SectionCard>

      <SectionCard
        title="Fees"
        actions={
          paths.fees && (
            <Link href={paths.fees} className={linkClass}>
              All fees
            </Link>
          )
        }
      >
        {fees.length === 0 && <p className="m-0 text-sm text-ink-muted">No fees added yet.</p>}
        {fees.map((f) => (
          <div
            key={f.id}
            className="flex justify-between gap-3 border-b border-line-soft py-2 text-[13.5px] last:border-b-0"
          >
            <span>
              {f.name} · {f.amount}
            </span>
            <Pill tone={feeStatusTone[f.status]}>{f.status}</Pill>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        title="Images for report"
        actions={
          <ImagesDialog
            projectName={project.short}
            reportHref={reportHref}
            trigger={
              <button type="button" className={linkClass}>
                Manage
              </button>
            }
          />
        }
      >
        <div className="grid grid-cols-2 gap-2.5">
          {projectImages.slice(0, 2).map((img) => (
            <figure key={img.title} className="m-0">
              <SitePicture kind={img.kind} label={img.title} />
              <figcaption className="mt-1 text-xs text-ink-muted">
                {img.kind === "map" ? "Google Map · site location" : "DP plan · R2 zone"}
              </figcaption>
            </figure>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Team"
        actions={
          admin && (
            <AllotWorkDialog
              trigger={
                <button type="button" className={linkClass}>
                  Allot work
                </button>
              }
            />
          )
        }
      >
        {project.team.map((id, i) => {
          const s = staffById(id);
          return (
            <div key={id} className="flex items-center gap-2.5 py-1.5">
              <Avatar initials={s.initials} tone={s.tone} size={28} />
              <span className="text-[13.5px]">
                <b>{s.name}</b> · {i === 0 ? "Lead" : s.short}
              </span>
            </div>
          );
        })}
      </SectionCard>
    </div>
  );
}
