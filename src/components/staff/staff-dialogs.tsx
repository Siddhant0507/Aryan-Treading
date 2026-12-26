"use client";

import { useState, type ReactNode } from "react";

import { WhatsAppIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Field, FormGrid, Input, Select, Textarea } from "@/components/kit/form";
import { toneFill, type Tone } from "@/components/kit/tone";
import {
  DialogClose,
  DialogComingSoonButton,
  FormDialog,
} from "@/components/shared/form-dialog";
import type { StaffMember } from "@/lib/data/staff";
import { reminderText, work } from "@/lib/data/work";

const specializations = [
  "Draftsman",
  "Architect",
  "Structural engineer",
  "Liaison coordinator",
  "Site supervisor",
  "Accounts",
];
const avatarTones: Tone[] = ["info", "purple", "teal", "success", "warn", "danger", "gold", "navy"];

/** 6.3 Add staff member, or edit one when `member` is given. */
export function StaffDialog({ trigger, member }: { trigger: ReactNode; member?: StaffMember }) {
  const id = member?.id ?? "new";
  const title = member ? "Edit staff member" : "Add staff member";
  return (
    <FormDialog
      trigger={trigger}
      title={title}
      width={640}
      confirmLabel={member ? "Save changes" : "Add staff member"}
      confirmFeature={member ? "Editing staff" : "Adding staff"}
    >
      <FormGrid>
        <Field id={`as_name_${id}`} label="Full name">
          <Input id={`as_name_${id}`} placeholder="e.g. Kiran Mane" defaultValue={member?.name} />
        </Field>
        <Field id={`as_des_${id}`} label="Designation">
          <Input id={`as_des_${id}`} placeholder="e.g. Junior architect" defaultValue={member?.role} />
        </Field>
        <Field id={`as_spec_${id}`} label="Specialization">
          <Select
            id={`as_spec_${id}`}
            options={specializations}
            defaultValue={specializations.find((s) => member?.role.startsWith(s.split(" ")[0]))}
          />
        </Field>
        <Field id={`as_phone_${id}`} label="Phone (WhatsApp)">
          <Input id={`as_phone_${id}`} type="tel" defaultValue={member?.phone ?? "+91 "} />
        </Field>
        <Field id={`as_email_${id}`} label="Email" className="sm:col-span-2">
          <Input
            id={`as_email_${id}`}
            type="email"
            placeholder="name@laxmiassociates.in"
            defaultValue={member?.email}
          />
        </Field>
        <fieldset className="m-0 border-0 p-0 sm:col-span-2">
          <legend className="mb-2 text-[13px] font-semibold text-ink-body">Avatar colour</legend>
          <div className="flex flex-wrap gap-2.5">
            {avatarTones.map((t, i) => (
              <label
                key={t}
                className="relative size-9 cursor-pointer rounded-full has-[:checked]:shadow-[0_0_0_3px_#fff,0_0_0_5px_var(--sw)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-brand"
                style={{ background: toneFill[t], ["--sw" as string]: toneFill[t] }}
              >
                <input
                  type="radio"
                  name={`as_col_${id}`}
                  aria-label={`Colour ${i + 1}`}
                  defaultChecked={(member?.tone ?? "info") === t}
                  className="absolute opacity-0"
                />
              </label>
            ))}
          </div>
        </fieldset>
        <Field id={`as_pw_${id}`} label={member ? "New password (leave empty to keep)" : "Login password"}>
          <Input id={`as_pw_${id}`} type="password" />
        </Field>
        <Field id={`as_acc_${id}`} label="Starting access">
          <Select id={`as_acc_${id}`} options={["View only", "No delete", "Full access", "No access"]} />
        </Field>
      </FormGrid>
      <p className="m-0 text-[13px] text-ink-muted">
        You can change screen access for this person later in Access control.
      </p>
    </FormDialog>
  );
}

export function DeleteStaffDialog({ trigger, member }: { trigger: ReactNode; member: StaffMember }) {
  return (
    <FormDialog
      trigger={trigger}
      title="Remove staff member?"
      width={480}
      confirmLabel="Remove"
      confirmFeature="Removing staff"
      confirmVariant="danger"
    >
      <p className="m-0 text-sm leading-[1.55] text-ink-body">
        {member.name} will no longer be able to sign in. Their {member.pending} pending works
        stay in the list so you can allot them to someone else.
      </p>
    </FormDialog>
  );
}

/** 6.5 WhatsApp reminder to a staff member, listing their overdue or due work. */
export function StaffReminderDialog({ trigger, member }: { trigger: ReactNode; member: StaffMember }) {
  const text = reminderText(member.name.split(" ")[0], work.filter((w) => w.who === member.id));
  const [copied, setCopied] = useState(false);
  const boxId = `rem_${member.id}`;
  return (
    <FormDialog
      trigger={trigger}
      title="WhatsApp reminder"
      description="Opens WhatsApp with this message. You press send there."
      width={560}
      footer={
        <>
          <DialogClose className={buttonClass("outline")}>Cancel</DialogClose>
          <button
            type="button"
            className={buttonClass("outline")}
            onClick={() => {
              const box = document.getElementById(boxId) as HTMLTextAreaElement | null;
              void navigator.clipboard?.writeText(box?.value ?? text).then(() => setCopied(true));
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <DialogComingSoonButton feature="Opening WhatsApp" variant="whatsapp">
            <WhatsAppIcon size={16} />
            Open in WhatsApp
          </DialogComingSoonButton>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-[10px] bg-panel p-3">
        <Avatar initials={member.initials} tone={member.tone} size={36} />
        <div className="text-sm">
          <b>{member.name}</b> <span className="text-ink-muted">· {member.phone}</span>
        </div>
      </div>
      <Textarea id={boxId} aria-label="Reminder message" rows={11} defaultValue={text} />
    </FormDialog>
  );
}
