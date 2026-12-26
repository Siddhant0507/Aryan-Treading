"use client";

import Link from "next/link";
import { useState } from "react";

import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { ShieldIcon, UserIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { CheckRow, Field, Input, Select } from "@/components/kit/form";
import { admin, staff } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

type Role = "admin" | "staff";

const roles: Record<Role, { label: string; hint: string; href: string; cta: string }> = {
  admin: {
    label: "Admin",
    hint: "Full access: approvals, clients, fees, staff, feasibility and access control.",
    href: "/admin",
    cta: "Sign in as admin",
  },
  staff: {
    label: "Staff",
    hint: "Pick your name. You see only the screens the admin has given you.",
    href: "/app",
    cta: "Sign in as staff",
  },
};

/** Design only: the Admin / Staff switch changes the fields and button; no real sign-in yet. */
export function SignInForm() {
  const [role, setRole] = useState<Role>("admin");
  const current = roles[role];

  return (
    <form className="flex w-full max-w-[400px] flex-col gap-5">
      <div>
        <h2 className="m-0 text-[34px]">Sign in</h2>
        <p className="mt-1.5 mb-0 text-[15px] text-ink-muted">
          For the Laxmi Associates team. Choose how you sign in.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Sign in as"
        className="grid grid-cols-2 gap-1 rounded-[10px] bg-segment p-1"
      >
        {(Object.keys(roles) as Role[]).map((r) => {
          const selected = r === role;
          const Icon = r === "admin" ? ShieldIcon : UserIcon;
          return (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setRole(r)}
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-[7px] text-sm",
                selected
                  ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(20,26,34,0.14),0_0_0_1px_rgba(20,26,34,0.04)]"
                  : "font-medium text-ink-muted hover:text-ink",
              )}
            >
              <Icon size={16} />
              {roles[r].label}
            </button>
          );
        })}
      </div>
      <p className="-mt-2 mb-0 text-[13px] text-ink-muted">{current.hint}</p>

      {role === "admin" ? (
        <Field id="ad_email" label="Admin email">
          <Input id="ad_email" type="email" autoComplete="username" defaultValue={admin.email} />
        </Field>
      ) : (
        <Field id="st_name" label="Your name">
          <Select id="st_name" options={staff.map((s) => `${s.name} · ${s.role}`)} />
        </Field>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between">
          <label htmlFor="pw" className="text-[13px] font-semibold text-ink-body">
            Password
          </label>
          <ForgotPasswordDialog>
            <button type="button" className="text-[13px] font-semibold text-brand-hover hover:underline">
              Forgot password?
            </button>
          </ForgotPasswordDialog>
        </div>
        <Input id="pw" type="password" autoComplete="current-password" defaultValue="password123" />
      </div>

      <CheckRow label="Keep me signed in on this device" className="text-ink-body" />

      <Link href={current.href} className={buttonClass("primary", "lg", "w-full")}>
        {current.cta}
      </Link>

      <div className="rounded-[10px] border border-line bg-panel px-4 py-3.5 text-[13px] leading-normal text-ink-body">
        Staff passwords and screen access are set by the admin in Access
        control. Clients don&apos;t need an account. They get updates on
        WhatsApp, email or a PDF report.
      </div>
    </form>
  );
}
