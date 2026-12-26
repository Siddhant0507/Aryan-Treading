import type { Metadata } from "next";

import {
  DashboardHero,
  QuickActions,
  RecentVisitsCard,
} from "@/components/dashboard/dashboard-actions";
import {
  DashboardStats,
  DeadlinesCard,
  PendingFeesCard,
  PipelineCard,
  WorkloadCard,
} from "@/components/dashboard/dashboard-cards";
import { PageMain } from "@/components/kit/page";

export const metadata: Metadata = { title: "Dashboard" };

/** 2.1 Admin dashboard. */
export default function AdminDashboard() {
  return (
    <PageMain>
      <DashboardHero />
      <DashboardStats />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <PipelineCard />
        <DeadlinesCard />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <PendingFeesCard />
        <WorkloadCard />
        <RecentVisitsCard />
      </div>
      <QuickActions />
    </PageMain>
  );
}
