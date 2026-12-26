import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";
import { LogoMark } from "@/components/brand/logo-mark";
import { firm } from "@/lib/data/staff";

export const metadata: Metadata = { title: "Sign in" };

/** Grid with a house outline, behind the brand panel. */
function BrandPanelLines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 720 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="absolute inset-0 size-full opacity-40"
    >
      <g stroke="#2A3B4F" strokeWidth="1.5">
        <path d="M0 120h720M0 240h720M0 360h720M0 480h720M0 600h720M0 720h720M0 840h720M120 0v900M240 0v900M360 0v900M480 0v900M600 0v900" />
      </g>
      <g stroke="#8B6A2E" strokeWidth="2.5">
        <path d="M360 300l180-120 180 120v300H360z" />
        <path d="M420 600V420h120v180M600 600V440h60v160" />
        <path d="M330 640h420" />
      </g>
      <g stroke="#6E5728" strokeWidth="1.5" strokeDasharray="6 6">
        <path d="M360 660v40M720 660v40M360 690h360" />
      </g>
    </svg>
  );
}

const stages = [
  "Building permission",
  "Plinth checking",
  "Occupancy certificate",
  "Feasibility reports",
];

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-ink lg:flex-row">
      <section className="relative flex flex-col justify-between gap-10 overflow-hidden bg-navy px-6 py-8 text-white sm:px-10 sm:py-10 lg:min-h-svh lg:flex-1 lg:px-14 lg:py-12">
        <BrandPanelLines />

        <div className="relative flex items-center gap-3.5">
          <LogoMark className="size-11 rounded-lg sm:size-[52px]" />
          <div>
            <div className="font-heading text-[22px] leading-tight font-bold sm:text-[26px]">
              {firm.fullName}
            </div>
            <div className="text-sm text-brand-light">{firm.services}</div>
          </div>
        </div>

        <div className="relative max-w-[500px]">
          <h1 className="m-0 text-[34px] leading-[1.08] sm:text-[50px]">
            Every approval, every NOC, every deadline. In one place.
          </h1>
          <p className="mt-4 mb-0 text-[15px] leading-relaxed text-navy-text sm:text-[17px]">
            Track PCMC, PMRDA and Nagar Parishad approvals, keep document
            checklists, allot work to staff and keep clients informed.
          </p>
        </div>

        <div className="relative hidden flex-wrap gap-7 text-[13px] text-navy-sub sm:flex">
          {stages.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-6 py-10 sm:py-12 lg:px-6">
        <SignInForm />
      </section>
    </div>
  );
}
