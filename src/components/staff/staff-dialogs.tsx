"use client";

import { useState, type ReactNode } from "react";

import { WhatsAppIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Textarea } from "@/components/kit/form";
import {
  DialogClose,
  DialogComingSoonButton,
  FormDialog,
} from "@/components/shared/form-dialog";
import type { StaffMember } from "@/lib/data/staff";
import { reminderText, work } from "@/lib/data/work";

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
