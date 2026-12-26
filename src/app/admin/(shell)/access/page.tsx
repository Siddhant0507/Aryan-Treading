import type { Metadata } from "next";

import { AccessCard } from "@/components/access/access-card";
import { buttonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Input } from "@/components/kit/form";
import { PageHeader, PageMain } from "@/components/kit/page";
import { ComingSoon } from "@/components/shared/coming-soon";
import { staff } from "@/lib/data/staff";

export const metadata: Metadata = { title: "Access control" };

/** 8.1 Access control: admin password and what each staff member can see and change. */
export default function AccessPage() {
  return (
    <PageMain>
      <PageHeader eyebrow="Admin only" title="Access control" />
      <Card className="flex flex-wrap items-end gap-3 px-5 py-[18px]">
        <div className="min-w-[240px] flex-1">
          <h2 className="m-0 text-[19px]">Admin password</h2>
          <p className="mt-0.5 mb-0 text-[13px] text-ink-muted">
            Change the default password before giving staff access.
          </p>
        </div>
        <Input type="password" aria-label="Current admin password" placeholder="Current" className="w-full sm:w-[180px]" />
        <Input type="password" aria-label="New admin password" placeholder="New password" className="w-full sm:w-[180px]" />
        <ComingSoon feature="Changing the admin password">
          <button type="button" className={buttonClass("primary")}>
            Change
          </button>
        </ComingSoon>
      </Card>
      {staff.map((m) => (
        <AccessCard key={m.id} member={m} />
      ))}
      <p className="m-0 text-[13px] text-ink-muted">
        Dashboard, Staff and work, Fees, Site visits and Feasibility follow the same rules.
      </p>
    </PageMain>
  );
}
