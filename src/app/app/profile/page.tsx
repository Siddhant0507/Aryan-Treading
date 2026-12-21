import type { Metadata } from "next";
import Link from "next/link";

import { ChangePasswordSheet } from "@/components/employee/employee-sheets";
import { EmployeeTopLinks } from "@/components/employee/employee-nav";
import { ChevronRightIcon } from "@/components/icons";
import { myProfile } from "@/lib/employee-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My profile" };

const card = "rounded-xl border border-line bg-white";
const rowClass =
  "flex min-h-[52px] items-center justify-between border-t border-line-soft text-[15px]";

export default function ProfilePage() {
  const p = myProfile;
  const details = [
    { label: "Mobile", value: p.mobile },
    { label: "Email", value: p.email },
    { label: "Joined", value: p.joined },
    { label: "Reports to", value: p.reportsTo },
    { label: "Emergency contact", value: null },
  ];

  return (
    <>
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-4 pb-16 lg:px-8">
          <h1 className="m-0 font-heading text-[22px] font-bold">My profile</h1>
          <EmployeeTopLinks />
          <Link
            href="/app/profile/edit"
            className="inline-flex h-10 items-center rounded-lg border border-[#3A4757] px-3.5 text-[13px] font-semibold text-white no-underline hover:bg-navy-raised hover:text-white"
          >
            Edit
          </Link>
        </div>
      </header>

      <main className="mx-auto -mt-12 grid w-full max-w-6xl grid-cols-1 items-start gap-3.5 px-4 pb-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:pb-8">
        <section
          className={cn(
            card,
            "flex flex-col items-center gap-1.5 p-5 text-center",
          )}
        >
          <div
            aria-label="Profile photo"
            role="img"
            className="flex size-24 items-center justify-center rounded-full border-4 border-white bg-info-soft text-xs text-info shadow-[0_0_0_1px_var(--color-line)]"
          >
            Photo
          </div>
          <h2 className="mt-2 mb-0 font-heading text-[26px] font-bold">
            {p.name}
          </h2>
          <div className="text-sm text-ink-muted">
            {p.designation} · {p.department}
          </div>
          <span className="mt-1 rounded-full bg-line-soft px-2.5 py-[3px] text-xs font-semibold text-ink-body">
            Employee ID {p.employeeId}
          </span>
          <div className="mt-3.5 grid w-full grid-cols-3 gap-2">
            {p.stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-panel px-1 py-2.5">
                <div className="text-xl font-bold">{s.value}</div>
                <div className="text-[11.5px] text-ink-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-3.5">
          <section className={cn(card, "px-4 py-1")}>
            <h3 className="mt-3 mb-1 text-lg font-bold">Personal details</h3>
            {details.map((d) => (
              <div
                key={d.label}
                className="flex justify-between gap-3 border-t border-line-soft py-3 text-sm"
              >
                <span className="text-ink-muted">{d.label}</span>
                {d.value ? (
                  <span className="text-right font-semibold break-all">
                    {d.value}
                  </span>
                ) : (
                  <Link
                    href="/app/profile/edit"
                    className="text-right font-semibold"
                  >
                    Add
                  </Link>
                )}
              </div>
            ))}
          </section>

          <section className={cn(card, "px-4 pt-1 pb-2")}>
            <h3 className="mt-3 mb-1 text-lg font-bold">
              Skills and certificates
            </h3>
            {p.certificates.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between gap-2 border-t border-line-soft py-2.5"
              >
                <div>
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div
                    className={cn(
                      "text-xs",
                      c.status === "renew" ? "text-danger" : "text-ink-muted",
                    )}
                  >
                    {c.note}
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-[3px] text-xs font-semibold whitespace-nowrap",
                    c.status === "renew"
                      ? "bg-warn-soft text-warn"
                      : "bg-success-soft text-success",
                  )}
                >
                  {c.status === "renew" ? "Renew soon" : "Valid"}
                </span>
              </div>
            ))}
          </section>

          <section className={cn(card, "px-4 py-1")}>
            <h3 className="mt-3 mb-1 text-lg font-bold">Settings</h3>
            {[
              "WhatsApp alerts for new tasks",
              "Daily reminder to log work, 6 PM",
            ].map((label) => (
              <label
                key={label}
                className={cn(rowClass, "cursor-pointer gap-3")}
              >
                {label}
                <input
                  type="checkbox"
                  defaultChecked
                  className="size-[22px] flex-none accent-brand"
                />
              </label>
            ))}
            <Link
              href="/app/profile/edit"
              className={cn(rowClass, "text-ink no-underline hover:text-ink")}
            >
              Language
              <span className="flex items-center gap-1.5 text-sm text-ink-muted">
                English
                <ChevronRightIcon />
              </span>
            </Link>
            <ChangePasswordSheet>
              <button
                type="button"
                className={cn(rowClass, "w-full text-left text-ink")}
              >
                Change password
                <ChevronRightIcon className="text-ink-muted" />
              </button>
            </ChangePasswordSheet>
          </section>

          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-lg border border-brand-border bg-white text-[15px] font-semibold text-danger no-underline hover:bg-brand-soft hover:text-danger"
          >
            Log out
          </Link>
        </div>
      </main>
    </>
  );
}
