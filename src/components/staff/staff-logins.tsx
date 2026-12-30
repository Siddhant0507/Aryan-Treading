import { connection } from "next/server";
import { Suspense } from "react";

import { KeyIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { SectionCard } from "@/components/kit/card";
import { SetStaffPasswordDialog } from "@/components/staff/staff-login-dialogs";
import { createClient } from "@/lib/supabase/server";

const note = "m-0 text-sm text-ink-muted";

/** Real staff accounts from Supabase, each with a Set password button. */
export function StaffLogins() {
  return (
    <SectionCard title="Staff logins">
      <Suspense fallback={<p className={note}>Loading staff logins…</p>}>
        <LoginList />
      </Suspense>
    </SectionCard>
  );
}

async function LoginList() {
  // Supabase reads the clock, so keep this out of prerendered shells.
  await connection();
  const supabase = await createClient();
  // Row Level Security returns every profile only to the admin.
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, designation")
    .eq("role", "staff")
    .not("is_active", "is", false)
    .order("created_at");

  if (error) {
    console.error("StaffLogins: could not read profiles", error.code, error.message);
    return <p className={note}>Could not load staff logins. Refresh the page to try again.</p>;
  }
  if (data.length === 0) {
    return <p className={note}>No staff logins yet. Use Add staff member on the Staff page.</p>;
  }
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-line-soft p-0">
      {data.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0 flex-1">
            <b>{s.full_name}</b>
            <div className="text-[12.5px] break-words text-ink-muted">
              {[s.designation, s.email].filter(Boolean).join(" · ")}
            </div>
          </div>
          <SetStaffPasswordDialog
            staffId={s.id}
            name={s.full_name}
            trigger={
              <button type="button" className={buttonClass("outline", "sm")}>
                <KeyIcon size={16} />
                Set password
              </button>
            }
          />
        </li>
      ))}
    </ul>
  );
}
