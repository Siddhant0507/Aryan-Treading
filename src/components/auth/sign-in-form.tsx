"use client";

import { useActionState, useState } from "react";

import { signIn } from "@/app/login/actions";
import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { ShieldIcon, UserIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Field, Input } from "@/components/kit/form";
import { cn } from "@/lib/utils";

type Role = "admin" | "staff";

const roles: Record<Role, { label: string; hint: string; cta: string }> = {
  admin: {
    label: "Admin",
    hint: "Full access: approvals, clients, fees, staff, feasibility and access control.",
    cta: "Sign in as admin",
  },
  staff: {
    label: "Staff",
    hint: "Use the email the admin added for you. You see only the screens the admin has given you.",
    cta: "Sign in as staff",
  },
};

/** The account must match the chosen Admin / Staff tab; the server checks it. */
export function SignInForm() {
  const [role, setRole] = useState<Role>("admin");
  const current = roles[role];
  const [state, action, pending] = useActionState(signIn, null);

  return (
    <form action={action} className="flex w-full max-w-[400px] flex-col gap-5">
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

      <input type="hidden" name="tab" value={role} />
      <Field id="email" label={role === "admin" ? "Admin email" : "Your email"}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.email}
        />
      </Field>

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
        <Input id="pw" name="password" type="password" autoComplete="current-password" required />
      </div>

      {state?.tab === role && (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full")}>
        {pending ? "Signing in…" : current.cta}
      </button>

      <div className="rounded-[10px] border border-line bg-panel px-4 py-3.5 text-[13px] leading-normal text-ink-body">
        Staff passwords and screen access are set by the admin in Access
        control. Clients don&apos;t need an account. They get updates on
        WhatsApp, email or a PDF report.
      </div>
    </form>
  );
}
