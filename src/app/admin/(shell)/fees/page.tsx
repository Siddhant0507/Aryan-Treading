import type { Metadata } from "next";

import { FeeDialog } from "@/components/fees/add-fee-dialog";
import { FeesBoard } from "@/components/fees/fees-board";
import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { StatCard } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";
import { feeTotals } from "@/lib/data/fees";

export const metadata: Metadata = { title: "Fees" };

/** 9.1 Fees: government fees and challans. */
export default function FeesPage() {
  return (
    <PageMain>
      <PageHeader
        eyebrow="Government fees and challans"
        title="Fees"
        actions={
          <FeeDialog
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Add fee
              </button>
            }
          />
        }
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total fees" value={feeTotals.total} sub={`${feeTotals.projects} projects`} />
        <StatCard label="Paid" value={feeTotals.paid} valueClass="text-success" sub={`${feeTotals.receipts} receipts`} />
        <StatCard label="Pending" value={feeTotals.pending} valueClass="text-warn" sub={`${feeTotals.pendingEntries} entries`} />
        <StatCard label="Overdue" value={feeTotals.overdue} valueClass="text-danger" sub="Premium FSI, Hinjewadi" />
      </div>
      <FeesBoard />
    </PageMain>
  );
}
