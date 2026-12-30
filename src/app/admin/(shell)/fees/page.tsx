import type { Metadata } from "next";
import { Suspense } from "react";

import { FeesBoard } from "@/components/fees/fees-board";
import { SavedFeeDialog, type FeeProjects } from "@/components/fees/saved-fee-dialogs";
import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card, StatCard } from "@/components/kit/card";
import { PageHeader, PageMain } from "@/components/kit/page";
import type { FeeStatus } from "@/lib/data/fees";
import { getFeeProjects, getFees } from "@/lib/fees";
import { shortRupees } from "@/lib/money";

export const metadata: Metadata = { title: "Fees" };

function ListMessage({ children }: { children: string }) {
  return <Card className="px-5 py-16 text-center text-sm text-ink-muted sm:py-16">{children}</Card>;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

async function FeeList({ projects }: { projects: FeeProjects }) {
  const fees = await getFees();
  if ("error" in fees) return <ListMessage>{fees.error}</ListMessage>;

  const figure = (status?: FeeStatus) => {
    const list = fees.filter((f) => !status || f.status === status);
    return { value: shortRupees(list.reduce((sum, f) => sum + f.amount, 0)), count: list.length };
  };
  const [total, paid, pending, overdue] = [
    figure(),
    figure("Paid"),
    figure("Pending"),
    figure("Overdue"),
  ];
  const projectCount = new Set(fees.map((f) => f.project.id)).size;
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total fees" value={total.value} sub={plural(projectCount, "project")} />
        <StatCard label="Paid" value={paid.value} valueClass="text-success" sub={plural(paid.count, "fee")} />
        <StatCard label="Pending" value={pending.value} valueClass="text-warn" sub={plural(pending.count, "fee")} />
        <StatCard label="Overdue" value={overdue.value} valueClass="text-danger" sub={plural(overdue.count, "fee")} />
      </div>
      <FeesBoard fees={fees} projects={projects} />
    </>
  );
}

/** 9.1 Fees: government fees and challans. */
export default function FeesPage() {
  // Not awaited: only the popups need it.
  const projects = getFeeProjects();
  return (
    <PageMain>
      <PageHeader
        eyebrow="Government fees and challans"
        title="Fees"
        actions={
          <SavedFeeDialog
            projects={projects}
            trigger={
              <button type="button" className={buttonClass("primary")}>
                <PlusIcon size={16} />
                Add fee
              </button>
            }
          />
        }
      />
      <Suspense fallback={<ListMessage>Loading fees…</ListMessage>}>
        <FeeList projects={projects} />
      </Suspense>
    </PageMain>
  );
}
