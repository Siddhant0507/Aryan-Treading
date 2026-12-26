"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DropdownMenu } from "radix-ui";

import { Avatar } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Field, FormGrid, Input } from "@/components/kit/form";
import { KeyIcon, LockIcon, SignOutIcon, UserIcon } from "@/components/icons";
import { ComingSoon } from "@/components/shared/coming-soon";
import { FormDialog } from "@/components/shared/form-dialog";
import { admin } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

const itemClass =
  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-page hover:text-ink";

/** 2.3 Edit profile: details shown on reports, and an optional password change. */
export function EditAdminProfileDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit profile"
      description="Shown on client reports and feasibility letterheads"
      width={640}
      confirmLabel="Save changes"
      confirmFeature="Saving your profile"
    >
      <div className="flex flex-wrap items-center gap-4">
        <Avatar initials={admin.initials} tone="navy" size={64} />
        <div className="flex flex-wrap items-center gap-2">
          <ComingSoon feature="Changing your photo">
            <button type="button" className={buttonClass("outline")}>
              Change photo
            </button>
          </ComingSoon>
          <ComingSoon feature="Removing your photo">
            <button
              type="button"
              className="px-2 text-sm font-semibold text-danger hover:underline"
            >
              Remove
            </button>
          </ComingSoon>
        </div>
      </div>
      <FormGrid>
        <Field id="ap_name" label="Full name">
          <Input id="ap_name" defaultValue={admin.name} />
        </Field>
        <Field id="ap_des" label="Designation">
          <Input id="ap_des" defaultValue="Principal architect" />
        </Field>
        <Field id="ap_email" label="Email">
          <Input id="ap_email" type="email" defaultValue={admin.email} />
        </Field>
        <Field id="ap_phone" label="Phone (WhatsApp)">
          <Input id="ap_phone" type="tel" defaultValue={admin.phone} />
        </Field>
        <Field id="ap_coa" label="CoA registration no." className="sm:col-span-2">
          <Input id="ap_coa" defaultValue="CA/2009/45xxx" />
        </Field>
      </FormGrid>
      <div className="flex flex-col gap-3.5 border-t border-line-soft pt-4">
        <h3 className="m-0 text-[17px]">Change admin password</h3>
        <FormGrid>
          <Field id="ap_cur" label="Current password" className="sm:col-span-2">
            <Input id="ap_cur" type="password" autoComplete="current-password" />
          </Field>
          <Field id="ap_new" label="New password">
            <Input id="ap_new" type="password" autoComplete="new-password" />
          </Field>
          <Field id="ap_new2" label="Confirm new password">
            <Input id="ap_new2" type="password" autoComplete="new-password" />
          </Field>
        </FormGrid>
        <p className="m-0 text-[13px] text-ink-muted">
          Leave blank to keep your current password. At least 8 characters.
        </p>
      </div>
    </FormDialog>
  );
}

/**
 * 2.2 Profile menu, opened from the account block in the sidebar (or the
 * avatar in the phone top bar). Edit profile and Change password both open
 * the Edit profile popup.
 */
export function AdminAccountMenu({
  children,
  side = "top",
  align = "start",
}: {
  children: ReactNode;
  side?: "top" | "bottom";
  align?: "start" | "end";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      {menuOpen && (
        <div aria-hidden="true" className="fixed inset-0 z-40 bg-[rgba(20,26,34,0.35)]" />
      )}
      <DropdownMenu.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side={side}
            align={align}
            sideOffset={8}
            aria-label="Account"
            className="z-50 flex w-63 flex-col gap-0.5 rounded-xl bg-white p-2 text-ink shadow-[0_16px_40px_rgba(20,26,34,0.35)]"
          >
            <div className="mb-1 flex items-center gap-3 border-b border-line-soft px-3 pt-2.5 pb-3">
              <Avatar initials={admin.initials} tone="navy" size={36} />
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{admin.name}</span>
                <span className="truncate text-xs text-ink-muted">{admin.email}</span>
              </div>
            </div>
            <DropdownMenu.Item className={itemClass} onSelect={() => setProfileOpen(true)}>
              <UserIcon />
              Edit profile
            </DropdownMenu.Item>
            <DropdownMenu.Item className={itemClass} onSelect={() => setProfileOpen(true)}>
              <KeyIcon />
              Change password
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href="/admin/access">
                <LockIcon />
                Access control
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-line-soft" />
            <DropdownMenu.Item
              asChild
              className={cn(itemClass, "text-danger hover:text-danger")}
            >
              <Link href="/login">
                <SignOutIcon />
                Sign out
              </Link>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <EditAdminProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}

