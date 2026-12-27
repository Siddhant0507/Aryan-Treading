import { signOut } from "@/app/login/actions";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { KeyIcon, SignOutIcon } from "@/components/icons";
import { UserAvatar, UserText } from "@/components/shared/current-user";
import { buttonClass } from "@/components/kit/buttons";
import { Card, SectionCard } from "@/components/kit/card";
import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import { accessActions, currentStaffAccess } from "@/lib/data/access";

/** 13.3 Staff desktop profile: access table and change password. */
export function DeskProfile() {
  return (
    <main className="flex flex-col gap-6 px-10 py-8">
      <Card className="flex items-center gap-[18px]">
        <UserAvatar size={72} />
        <div className="flex-1">
          <h1 className="m-0 text-[30px]"><UserText field="name" /></h1>
          <div className="text-sm text-ink-muted">
            <UserText field="contact" />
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
                {currentStaffAccess.map(([name, allowed]) => (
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
            Set by the admin.
          </p>
        </SectionCard>
        <div id="change-password" className="scroll-mt-6">
          <SectionCard title="Password">
            <div className="flex flex-col gap-3.5">
              <p className="m-0 text-sm text-ink-muted">
                Changing your password signs you out on your other devices.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <ChangePasswordDialog
                  trigger={
                    <button type="button" className={buttonClass("primary")}>
                      <KeyIcon size={16} />
                      Change password
                    </button>
                  }
                />
                <form action={signOut}>
                  <button type="submit" className={buttonClass("danger")}>
                    <SignOutIcon size={16} />
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </main>
  );
}
