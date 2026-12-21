"use client";

import type { ReactNode } from "react";

import { ComingSoon } from "@/components/shared/coming-soon";
import {
  DialogField as Field,
  FormDialog,
} from "@/components/shared/form-dialog";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-11 w-full rounded-lg border-line-strong bg-white px-3 text-sm text-ink md:text-sm placeholder:text-ink-muted/80";

/** 1.2 Forgot password: code on WhatsApp, then a new password. Design only. */
export function ForgotPasswordDialog({
  children,
  email,
}: {
  children: ReactNode;
  email?: string;
}) {
  return (
    <FormDialog
      trigger={children}
      title="Reset your password"
      width={500}
      cancelLabel="Back to sign in"
      confirmLabel="Reset password"
      confirmFeature="Password reset"
    >
      <Field id="fp-account" label="Email or mobile number">
        <Input
          id="fp-account"
          autoComplete="username"
          defaultValue={email}
          className={inputClass}
        />
      </Field>
      <p className="m-0 text-[13px] leading-normal text-ink-muted">
        We will send a 6-digit code on WhatsApp to the mobile number on your
        account.
      </p>
      <Field id="fp-code" label="Enter code">
        <Input
          id="fp-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="6-digit code"
          className={`${inputClass} text-lg tracking-[6px] md:text-lg placeholder:text-sm placeholder:tracking-normal`}
        />
        <span className="text-xs text-ink-muted">
          Code sent to +91 98XXX XXX10 ·{" "}
          <ComingSoon feature="Resending codes">
            <button
              type="button"
              className="font-semibold text-brand-hover hover:text-brand-deep"
            >
              Resend in 0:45
            </button>
          </ComingSoon>
        </span>
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field id="fp-new" label="New password">
          <Input
            id="fp-new"
            type="password"
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
        <Field id="fp-confirm" label="Confirm password">
          <Input
            id="fp-confirm"
            type="password"
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
      </div>
    </FormDialog>
  );
}
