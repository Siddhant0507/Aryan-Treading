import type { Metadata } from "next";
import Link from "next/link";

import { KeyIcon, SignOutIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { ChangePasswordDialog } from "@/components/staff-app/change-password-dialog";
import { DeskProfile } from "@/components/staff-app/desk-profile";
import { StaffBody, StaffTopBar } from "@/components/staff-app/staff-shell";
import { accessModules, staffAccess } from "@/lib/data/access";
import { me } from "@/lib/data/my-work";
import { admin, staffById } from "@/lib/data/staff";

export const metadata: Metadata = { title: "Profile" };

/** 12.4 Staff profile: counts, what they may do, password and sign out. */
export default function StaffProfilePage() {
  const m = staffById(me.staffId);
  const access = staffAccess[m.id];
  const counts = [
    [m.allotted, "Allotted", "text-ink"],
    [m.done, "Done", "text-success"],
    [m.overdue, "Overdue", "text-danger"],
  ] as const;
  const modules = accessModules.filter((mod) => access[mod].length > 0);

  return (
    <>
      <StaffTopBar title="Profile" />
      <div className="lg:hidden">
      <StaffBody>
        <section className="flex items-center gap-3.5 rounded-xl border border-line bg-white p-4">
          <Avatar initials={m.initials} tone={m.tone} size={56} />
          <div>
            <div className="font-heading text-xl font-bold">{m.name}</div>
            <div className="text-[13px] text-ink-muted">
              {m.role} · {m.phone}
            </div>
          </div>
        </section>
        <div className="grid grid-cols-3 gap-2 text-center">
          {counts.map(([n, label, cls]) => (
            <div key={label} className="rounded-xl border border-line bg-white p-2.5">
              <div className={`text-lg font-bold ${cls}`}>{n}</div>
              <div className="text-xs text-ink-muted">{label}</div>
            </div>
          ))}
        </div>
        <section className="rounded-xl border border-line bg-white p-4">
          <h3 className="mt-0 mb-2 text-base">My access</h3>
          <ul className="m-0 list-none p-0 text-sm leading-[1.8]">
            {modules.map((mod) => (
              <li key={mod}>
                {mod} · {access[mod].map((a) => a.toLowerCase()).join(", ")}
              </li>
            ))}
          </ul>
          <p className="mt-2 mb-0 text-[12.5px] text-ink-muted">
            Set by the admin. Ask {admin.name} to change it.
          </p>
        </section>
        <ChangePasswordDialog
          trigger={
            <button type="button" className={buttonClass("outline", "md", "w-full")}>
              <KeyIcon size={16} />
              Change password
            </button>
          }
        />
        <Link href="/login" className={buttonClass("danger", "md", "w-full")}>
          <SignOutIcon size={16} />
          Sign out
        </Link>
      </StaffBody>
      </div>
      <div className="hidden lg:block">
        <DeskProfile />
      </div>
    </>
  );
}
