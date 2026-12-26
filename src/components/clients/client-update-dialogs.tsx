"use client";

import type { ReactNode } from "react";

import { authorityById } from "@/lib/data/authorities";
import { ChecklistIcon, MailIcon, WhatsAppIcon } from "@/components/icons";
import { Bar } from "@/components/kit/progress";
import { CheckRow, Textarea } from "@/components/kit/form";
import {
  DialogClose,
  DialogComingSoonButton,
  FormDialog,
} from "@/components/shared/form-dialog";
import { buttonClass } from "@/components/kit/buttons";
import { LogoMark } from "@/components/brand/logo-mark";
import { emailUpdate, whatsappUpdate } from "@/lib/data/messages";
import type { Project } from "@/lib/data/projects";
import { admin, firm } from "@/lib/data/staff";

/**
 * 5.5 What the client gets on WhatsApp: the message to send (editable) and the
 * PDF report attached to it. Sending opens WhatsApp (not built yet).
 */
export function WhatsAppUpdateDialog({
  project,
  trigger,
}: {
  project: Project;
  trigger: ReactNode;
}) {
  return (
    <FormDialog
      trigger={trigger}
      title="WhatsApp update"
      description={`To ${project.client} · ${project.clientPhone}`}
      width={560}
      footer={
        <>
          <DialogClose className={buttonClass("outline")}>Cancel</DialogClose>
          <DialogComingSoonButton feature="Sending WhatsApp updates" variant="whatsapp">
            <WhatsAppIcon size={16} />
            Open in WhatsApp
          </DialogComingSoonButton>
        </>
      }
    >
      <div className="flex flex-col gap-2.5 rounded-xl bg-[#ECE5DD] p-3">
        <Textarea
          aria-label="Message to the client"
          defaultValue={whatsappUpdate(project)}
          rows={12}
          className="rounded-[0_10px_10px_10px] border-0 bg-white"
        />
        <div className="flex max-w-[88%] items-center gap-2.5 rounded-[10px] bg-white p-2">
          <div className="flex flex-1 items-center gap-2.5 rounded-lg bg-page p-2.5">
            <ChecklistIcon size={28} className="text-danger" />
            <div className="text-[13px]">
              <b>{project.short.replaceAll(" ", "-")}-status.pdf</b>
              <div className="text-xs text-ink-muted">1 page · PDF</div>
            </div>
          </div>
        </div>
      </div>
      <CheckRow label="Attach the PDF status report" />
    </FormDialog>
  );
}

/** 5.6 What the client gets by email: subject, status card and a link to the PDF. */
export function EmailUpdateDialog({
  project,
  trigger,
}: {
  project: Project;
  trigger: ReactNode;
}) {
  const mail = emailUpdate(project);
  return (
    <FormDialog
      trigger={trigger}
      title="Email update"
      description={`To ${project.client} · ${project.clientEmail}`}
      width={560}
      footer={
        <>
          <DialogClose className={buttonClass("outline")}>Cancel</DialogClose>
          <DialogComingSoonButton feature="Sending email updates">
            <MailIcon size={16} />
            Send email
          </DialogComingSoonButton>
        </>
      }
    >
      <h3 className="m-0 text-xl">{mail.subject}</h3>
      <div className="flex items-center gap-2.5">
        <LogoMark className="size-9 rounded-lg border border-line" />
        <div className="text-[13px]">
          <b>{firm.fullName}</b>
          <div className="text-ink-muted">to {project.client}</div>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="bg-navy p-4 text-white">
          <div className="font-heading text-lg">Project status update</div>
          <div className="text-[12.5px] text-brand-light">
            {project.name} · {authorityById(project.authority).label}
          </div>
        </div>
        <div className="flex flex-col gap-3 p-4 text-sm leading-[1.55]">
          <p className="m-0">{mail.intro}</p>
          <div>
            <div className="mb-1 flex justify-between text-[13px]">
              <span>{mail.stage}</span>
              <b>{project.progress}%</b>
            </div>
            <Bar value={project.progress} height={8} label={mail.stage} />
          </div>
          <ul className="m-0 pl-[18px] text-[13.5px]">
            {mail.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <span className={buttonClass("primary", "lg", "pointer-events-none w-full")}>
            Open the full report (PDF)
          </span>
        </div>
      </div>
      <p className="m-0 text-[12.5px] text-ink-muted">
        Reply to this email or call {admin.phone} with any questions.
      </p>
    </FormDialog>
  );
}
