"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { UserText } from "@/components/shared/current-user";
import { TodayText } from "@/components/shared/today";
import { NewProjectDialog } from "@/components/approvals/project-dialogs";
import { FeeDialog } from "@/components/fees/add-fee-dialog";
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
import { SectionCard } from "@/components/kit/card";
import { HeroLines } from "@/components/kit/illustrations";
import { AllotWorkDialog } from "@/components/staff/allot-work-dialog";
import { LogVisitDialog } from "@/components/visits/log-visit-dialog";
import { feeTotals } from "@/lib/data/fees";
import { staffById } from "@/lib/data/staff";
import { visits } from "@/lib/data/visits";
import { needsAttention } from "@/lib/data/warnings";

/** Dark greeting band with the two main actions. */
export function DashboardHero() {
  return (
    <section className="relative flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-[14px] bg-navy px-6 py-7 text-white sm:px-8">
      <HeroLines className="hidden sm:block" />
      <div className="relative">
        <div className="text-[13px] text-brand-light"><TodayText style="long" /></div>
        <h1 className="mt-1 mb-0 text-[28px] leading-tight sm:text-[34px]">
          Welcome, <UserText field="firstName" />
        </h1>
        <p className="mt-1.5 mb-0 text-[15px] text-navy-text">
          {needsAttention.length} timeline warnings and {feeTotals.outstanding} in fees
          pending need your attention.
        </p>
      </div>
      <div className="relative flex flex-wrap gap-3">
        <AllotWorkDialog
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

export function RecentVisitsCard() {
  return (
    <SectionCard
      title="Recent site visits"
      actions={
        <LogVisitDialog
          trigger={
            <button type="button" className={buttonClass("outline", "sm")}>
              Log visit
            </button>
          }
        />
      }
    >
      {visits.map((v) => (
        <Link
          key={v.id}
          href="/admin/site-visits"
          className="block border-b border-line-soft py-[9px] text-ink no-underline last:border-b-0 hover:text-ink"
        >
          <div className="text-sm font-semibold">{v.label}</div>
          <div className="text-[12.5px] text-ink-muted">
            {v.short} · {staffById(v.who).name} · {v.summary}
          </div>
        </Link>
      ))}
    </SectionCard>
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

export function QuickActions() {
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
        <LogVisitDialog
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<PinIcon />} label="Log site visit" />
            </button>
          }
        />
        <FeeDialog
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<RupeeIcon />} label="Add fee" />
            </button>
          }
        />
        <AllotWorkDialog
          trigger={
            <button type="button" className={tileClass}>
              <Tile icon={<TeamIcon />} label="Allot work" />
            </button>
          }
        />
        <Link href="/admin/whatsapp-templates" className={tileClass}>
          <Tile icon={<WhatsAppIcon />} label="WhatsApp client" />
        </Link>
        <Link href="/admin/feasibility" className={tileClass}>
          <Tile icon={<CalculatorIcon />} label="New feasibility" />
        </Link>
      </div>
    </section>
  );
}
