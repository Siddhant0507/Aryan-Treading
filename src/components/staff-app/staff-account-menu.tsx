"use client";

import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { useState, type ReactNode } from "react";

import { KeyIcon, SignOutIcon, UserIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { me } from "@/lib/data/my-work";
import { staffById } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

const itemClass =
  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink no-underline outline-none hover:bg-page hover:text-ink data-[highlighted]:bg-page";

/** Staff account menu: profile and access, change password, sign out. */
export function StaffAccountMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const m = staffById(me.staffId);
  return (
    <>
      {open && <div aria-hidden="true" className="fixed inset-0 z-40 bg-[rgba(20,26,34,0.35)]" />}
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            side="top"
            align="start"
            sideOffset={8}
            aria-label="Account"
            className="z-50 flex w-63 flex-col gap-0.5 rounded-xl bg-white p-2 text-ink shadow-[0_16px_40px_rgba(20,26,34,0.35)]"
          >
            <div className="mb-1 flex items-center gap-3 border-b border-line-soft px-3 pt-2.5 pb-3">
              <Avatar initials={m.initials} tone={m.tone} size={36} />
              <div className="flex min-w-0 flex-col">
                <span className="text-sm font-semibold">{m.name}</span>
                <span className="truncate text-xs text-ink-muted">{m.email}</span>
              </div>
            </div>
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href="/app/profile">
                <UserIcon />
                My profile and access
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href="/app/profile#change-password">
                <KeyIcon />
                Change password
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-line-soft" />
            <DropdownMenu.Item asChild className={cn(itemClass, "text-danger hover:text-danger")}>
              <Link href="/login">
                <SignOutIcon />
                Sign out
              </Link>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </>
  );
}
