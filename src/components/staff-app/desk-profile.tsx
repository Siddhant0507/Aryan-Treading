import Link from "next/link";

import { SignOutIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { Card, SectionCard } from "@/components/kit/card";
import { Field, Input } from "@/components/kit/form";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { ComingSoon } from "@/components/shared/coming-soon";
import {
  accessActions,
  accessModules,
  staffAccess,
  visitAccess,
  type AccessAction,
} from "@/lib/data/access";
import { me } from "@/lib/data/my-work";
import { admin, staffById } from "@/lib/data/staff";

/** 13.3 Staff desktop profile: access table and change password. */
export function DeskProfile() {
  const m = staffById(me.staffId);
  const rows: [string, AccessAction[]][] = [
    ...accessModules.map((mod) => [mod, staffAccess[m.id][mod]] as [string, AccessAction[]]),
    ["Site visits", visitAccess[m.id]],
  ];

  return (
    <main className="flex flex-col gap-6 px-10 py-8">
      <Card className="flex items-center gap-[18px]">
        <Avatar initials={m.initials} tone={m.tone} size={72} />
        <div className="flex-1">
          <h1 className="m-0 text-[30px]">{m.name}</h1>
          <div className="text-sm text-ink-muted">
            {m.role} · {m.phone} · {m.email}
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <SectionCard title="My access">
          <TableScroll>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={thClass}>Screen</th>
                  {accessActions.map((a) => (
                    <th key={a} className={thClass}>
                      {a}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, allowed]) => (
                  <tr key={name}>
                    <td className={tdClass}>{name}</td>
                    {accessActions.map((a) => (
                      <td key={a} className={tdClass}>
                        {allowed.includes(a) ? (
                          <span className="font-semibold text-success">
                            ✓<span className="sr-only"> allowed</span>
                          </span>
                        ) : (
                          <span className="text-ink-faint">
                            —<span className="sr-only"> not allowed</span>
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
          <p className="mt-3 mb-0 text-[13px] text-ink-muted">
            Set by the admin. Ask {admin.name} to change it.
          </p>
        </SectionCard>
        <div id="change-password" className="scroll-mt-6">
          <SectionCard title="Change password">
            <div className="flex flex-col gap-3.5">
              <Field id="sp_cur" label="Current password">
                <Input id="sp_cur" type="password" autoComplete="current-password" />
              </Field>
              <Field id="sp_new" label="New password">
                <Input id="sp_new" type="password" autoComplete="new-password" />
              </Field>
              <Field id="sp_new2" label="Confirm new password">
                <Input id="sp_new2" type="password" autoComplete="new-password" />
              </Field>
              <div className="flex flex-wrap gap-2.5">
                <ComingSoon feature="Changing passwords">
                  <button type="button" className={buttonClass("primary")}>
                    Save password
                  </button>
                </ComingSoon>
                <Link href="/login" className={buttonClass("danger")}>
                  <SignOutIcon size={16} />
                  Sign out
                </Link>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </main>
  );
}
