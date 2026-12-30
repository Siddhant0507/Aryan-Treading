import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { NewProjectDialog } from "@/components/approvals/project-dialogs";
import { HeroSummary } from "@/components/dashboard/dashboard-cards";
import { SavedFeeDialog, type FeeProjects } from "@/components/fees/saved-fee-dialogs";
import {
  BuildingIcon,
  CalculatorIcon,
  PinIcon,
  PlusIcon,
  RupeeIcon,
  TeamIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { IconTile } from "@/components/kit/badges";
import { buttonClass } from "@/components/kit/buttons";
import { HeroLines } from "@/components/kit/illustrations";
import { UserText } from "@/components/shared/current-user";
import { TodayText } from "@/components/shared/today";
import { NewTaskDialog } from "@/components/tasks/new-task-dialog";
import { VisitDialog } from "@/components/visits/visit-form";
import type { DashboardData } from "@/lib/dashboard";
import type { VisitOptions } from "@/lib/visit-options";

/** Dark greeting band with the two main actions. */
export function DashboardHero({ data }: { data: DashboardData }) {
  return (
    <section className="relative flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-[14px] bg-navy px-6 py-7 text-white sm:px-8">
      <HeroLines className="hidden sm:block" />
      <div className="relative">
        <div className="text-[13px] text-brand-light"><TodayText style="long" /></div>
        <h1 className="mt-1 mb-0 text-[28px] leading-tight sm:text-[34px]">
          Welcome, <UserText field="firstName" />
        </h1>
        <p className="mt-1.5 mb-0 min-h-[23px] text-[15px] text-navy-text">
          <Suspense>
            <HeroSummary data={data} />
          </Suspense>
        </p>
      </div>
      <div className="relative flex flex-wrap gap-3">
        <NewTaskDialog
          trigger={
            <button type="button" className={buttonClass("ghostDark")}>
              Allot work
            </button>
          }
        />
        <NewProjectDialog
          trigger={
            <button type="button" className={buttonClass("gold")}>
              <PlusIcon size={16} />
              New project
            </button>
          }
        />
      </div>
    </section>
  );
}

const tileClass =
  "flex w-full flex-col items-start gap-2 rounded-xl border border-line bg-white p-3.5 text-left text-sm font-semibold text-ink no-underline hover:border-line-strong hover:text-ink";

function Tile({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <>
      <IconTile>{icon}</IconTile>
      {label}
    </>
  );
}

export function QuickActions({
  feeProjects,
  visitOptions,
}: {
  feeProjects: FeeProjects;
  visitOptions: Promise<VisitOptions>;
}) {
  return (
    <section>
      <h2 className="mt-0 mb-3 text-[21px]">Quick actions</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <NewProjectDialog
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<BuildingIcon />} label="New project" />
            </button>
          }
        />
        <VisitDialog
          options={visitOptions}
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<PinIcon />} label="Log site visit" />
            </button>
          }
        />
        <SavedFeeDialog
          projects={feeProjects}
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<RupeeIcon />} label="Add fee" />
            </button>
          }
        />
        <NewTaskDialog
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<TeamIcon />} label="Allot work" />
            </button>
          }
        />
        <Link href="/admin/clients" className={tileClass}>
          <Tile icon={<WhatsAppIcon />} label="WhatsApp client" />
        </Link>
        <Link href="/admin/feasibility" className={tileClass}>
          <Tile icon={<CalculatorIcon />} label="New feasibility" />
        </Link>
      </div>
    </section>
  );
}
