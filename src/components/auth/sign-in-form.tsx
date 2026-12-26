"use client";

import Link from "next/link";
import { useState } from "react";

import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Role = "admin" | "employee";

const roles: Record<
  Role,
  { label: string; hint: string; email: string; href: string; cta: string }
> = {
  admin: {
    label: "Admin",
    hint: "Manage projects, tasks, employees and work logs.",
    email: "naru@aryantreadings.in",
    href: "/admin",
    cta: "Sign in as admin",
  },
  employee: {
    label: "Employee",
    hint: "See your tasks, update progress and log daily work.",
    email: "ramesh.patil@aryantreadings.in",
    href: "/app",
    cta: "Sign in as employee",
  },
};

const fieldClass =
  "mt-1.5 h-11 rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm placeholder:text-ink-muted/70";
const labelClass = "text-[13px] font-semibold text-ink-body";

function ShieldIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  );
}

/** Design only: the role switch changes the hint, placeholder and button; no real sign-in yet. */
export function SignInForm() {
  const [role, setRole] = useState<Role>("admin");
  const current = roles[role];

  return (
    <form className="flex w-full max-w-[400px] flex-col gap-5">
      <div>
        <h2 className="m-0 text-[34px] font-bold">Sign in</h2>
        <p className="mt-1.5 text-[15px] text-ink-muted">
          For Laxmi Associates staff. Choose how you want to sign in.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Sign in as"
        className="grid grid-cols-2 gap-1 rounded-[10px] bg-[#F1F3F5] p-1"
      >
        {(Object.keys(roles) as Role[]).map((r) => {
          const selected = r === role;
          return (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setRole(r)}
              className={cn(
                "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[7px] text-sm transition-colors",
                selected
                  ? "bg-white font-semibold text-ink shadow-[0_1px_3px_rgba(17,24,39,0.12),0_0_0_1px_rgba(17,24,39,0.04)]"
                  : "bg-transparent font-medium text-ink-muted hover:text-ink",
              )}
            >
              {r === "admin" ? <ShieldIcon /> : <PersonIcon />}
              {roles[r].label}
            </button>
          );
        })}
      </div>
      <p className="-mt-2 text-[13px] text-ink-muted">{current.hint}</p>

      <div>
        <Label htmlFor="email" className={labelClass}>
          Email or phone
        </Label>
        <Input
          id="email"
          name="email"
          autoComplete="username"
          placeholder={current.email}
          className={fieldClass}
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className={labelClass}>
            Password
          </Label>
          <ForgotPasswordDialog email={current.email}>
            <button
              type="button"
              className="text-[13px] font-semibold text-brand-hover hover:text-brand-deep"
            >
              Forgot password?
            </button>
          </ForgotPasswordDialog>
        </div>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          className={fieldClass}
        />
      </div>

      <Label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-normal text-ink-body">
        <Checkbox
          defaultChecked
          className="size-[18px] rounded-[4px] border-line-strong"
        />
        Keep me signed in on this device
      </Label>

      <Button
        asChild
        className="h-12 rounded-lg bg-brand text-[15px] font-semibold text-white hover:bg-brand-hover"
      >
        <Link href={current.href}>{current.cta}</Link>
      </Button>
    </form>
  );
}
