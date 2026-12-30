import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import { DashboardHero, QuickActions } from "@/components/dashboard/dashboard-actions";
import {
  CardNote,
  DashboardStats,
  DeadlinesCard,
  PendingFeesCard,
  PipelineCard,
  RecentVisitsCard,
  WorkloadCard,
} from "@/components/dashboard/dashboard-cards";
import { SectionCard, StatCard } from "@/components/kit/card";
import { PageMain } from "@/components/kit/page";
import { BoardOptionsProvider } from "@/components/tasks/board-options";
import { getDashboardData } from "@/lib/dashboard";
import { getFeeProjects } from "@/lib/fees";
import { getVisitOptions } from "@/lib/visits";

export const metadata: Metadata = { title: "Dashboard" };

/** A card that shows its title while its data loads. */
function Loading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <SectionCard title={title}>
          <CardNote>Loading…</CardNote>
        </SectionCard>
      }
    >
      {children}
    </Suspense>
  );
}

const statLabels = ["Projects", "Fees paid", "Staff work", "Site visits"];

/** 2.1 Admin dashboard. */
export default function AdminDashboard() {
  // Not awaited: each card shows as soon as its own data is in.
  const data = getDashboardData();
  return (
    <BoardOptionsProvider options={data.board}>
      <PageMain>
        <DashboardHero data={data} />
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              {statLabels.map((label) => (
                <StatCard key={label} label={label} value="…" sub="Loading" />
              ))}
            </div>
          }
        >
          <DashboardStats data={data} />
        </Suspense>
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <Loading title="Approval pipeline">
            <PipelineCard data={data} />
          </Loading>
          <Loading title="Task deadlines">
            <DeadlinesCard data={data} />
          </Loading>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Loading title="Pending fees">
            <PendingFeesCard data={data} />
          </Loading>
          <Loading title="Staff workload">
            <WorkloadCard data={data} />
          </Loading>
          <Loading title="Recent site visits">
            <RecentVisitsCard data={data} />
          </Loading>
        </div>
        <QuickActions feeProjects={getFeeProjects()} visitOptions={getVisitOptions("admin")} />
      </PageMain>
    </BoardOptionsProvider>
  );
}
