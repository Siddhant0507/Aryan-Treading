import { Field, Input } from "@/components/kit/form";
import { passwordHint } from "@/lib/auth-rules";

/** New password, typed twice. */
export function NewPasswordFields({ idPrefix, label = "New password" }: { idPrefix: string; label?: string }) {
  return (
    <>
      <Field id={`${idPrefix}_new`} label={label} hint={passwordHint}>
        <Input
          id={`${idPrefix}_new`}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>
      <Field id={`${idPrefix}_again`} label={`${label} again`}>
        <Input
          id={`${idPrefix}_again`}
          name="password_again"
          type="password"
          autoComplete="new-password"
          required
        />
      </Field>
    </>
  );
}
