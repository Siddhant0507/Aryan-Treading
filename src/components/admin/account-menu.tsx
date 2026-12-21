"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DropdownMenu } from "radix-ui";

import { inputClass } from "@/components/admin/ui";
import { ComingSoon } from "@/components/shared/coming-soon";
import {
  DialogField as Field,
  FormDialog,
} from "@/components/shared/form-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminUser } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const adminEmail = "naru@aryantreadings.in";

function Icon({ d }: { d: string[] }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}

const itemClass =
  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink no-underline outline-none data-[highlighted]:bg-page hover:text-ink";

/** 2.3 Edit profile (admin): account details and an optional password change. */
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
      description="Your admin account details"
      width={640}
      confirmLabel="Save changes"
      confirmFeature="Editing your profile"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="inline-flex size-16 flex-none items-center justify-center rounded-full bg-navy text-[11.5px] font-semibold text-white"
        >
          {adminUser.initials}
        </span>
        <div className="flex flex-wrap gap-2">
          <ComingSoon feature="Photo upload">
            <Button
              variant="outline"
              className="h-11 rounded-lg border-line-strong bg-white px-[18px] text-sm font-semibold text-ink hover:bg-page hover:text-ink"
            >
              Change photo
            </Button>
          </ComingSoon>
          <ComingSoon feature="Removing your photo">
            <button
              type="button"
              className="self-center px-2 text-sm font-semibold text-danger hover:underline"
            >
              Remove
            </button>
          </ComingSoon>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="ap-name" label="Full name">
          <Input
            id="ap-name"
            defaultValue={adminUser.name}
            className={inputClass}
          />
        </Field>
        <Field id="ap-role" label="Role">
          <Input
            id="ap-role"
            value={adminUser.role}
            readOnly
            className={cn(inputClass, "bg-page text-ink-muted")}
          />
        </Field>
        <Field id="ap-email" label="Email">
          <Input
            id="ap-email"
            type="email"
            defaultValue={adminEmail}
            className={inputClass}
          />
        </Field>
        <Field id="ap-phone" label="Phone (WhatsApp)">
          <Input
            id="ap-phone"
            type="tel"
            defaultValue="+91 98220 41567"
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-col gap-4 border-t border-line-soft pt-4">
        <h3 className="m-0 font-sans text-base font-semibold">
          Change password
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="ap-cur" label="Current password" className="sm:col-span-2">
            <Input
              id="ap-cur"
              type="password"
              autoComplete="current-password"
              className={inputClass}
            />
          </Field>
          <Field id="ap-new" label="New password">
            <Input
              id="ap-new"
              type="password"
              autoComplete="new-password"
              className={inputClass}
            />
          </Field>
          <Field id="ap-new2" label="Confirm new password">
            <Input
              id="ap-new2"
              type="password"
              autoComplete="new-password"
              className={inputClass}
            />
          </Field>
        </div>
        <p className="m-0 text-[13px] text-ink-muted">
          Leave blank to keep your current password. At least 8 characters.
        </p>
      </div>
    </FormDialog>
  );
}

/**
 * 2.2 Profile menu: opened from the account block in the sidebar (or the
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
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-[rgba(15,23,32,0.35)]"
        />
      )}
      <DropdownMenu.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side={side}
            align={align}
            sideOffset={8}
            aria-label="Account"
            className="z-50 flex w-62 flex-col gap-0.5 rounded-xl bg-white p-2 text-ink shadow-[0_16px_40px_rgba(15,23,32,0.35)]"
          >
            <div className="mb-1 flex items-center gap-3 border-b border-line-soft px-3 pt-2.5 pb-3">
              <span
                aria-hidden="true"
                className="inline-flex size-9 flex-none items-center justify-center rounded-full bg-navy text-[11.5px] font-semibold text-white"
              >
                {adminUser.initials}
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{adminUser.name}</span>
                <span className="truncate text-xs text-ink-muted">
                  {adminEmail}
                </span>
              </div>
            </div>
            <DropdownMenu.Item
              className={itemClass}
              onSelect={() => setProfileOpen(true)}
            >
              <Icon
                d={[
                  "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
                  "M4 21c0-4 4-6 8-6s8 2 8 6",
                ]}
              />
              Edit profile
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={itemClass}
              onSelect={() => setProfileOpen(true)}
            >
              <Icon d={["M5 11h14v10H5z", "M8 11V7a4 4 0 0 1 8 0v4"]} />
              Change password
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-line-soft" />
            <DropdownMenu.Item
              asChild
              className={cn(itemClass, "text-danger hover:text-danger")}
            >
              <Link href="/login">
                <Icon d={["M9 21H5V3h4", "M16 17l5-5-5-5", "M21 12H9"]} />
                Sign out
              </Link>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <EditAdminProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
      />
    </>
  );
}
