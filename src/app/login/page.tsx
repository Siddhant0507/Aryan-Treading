import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";
import { LogoMark } from "@/components/brand/logo-mark";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-ink lg:flex-row">
      {/* Brand panel */}
      <section className="relative flex flex-col justify-between gap-10 overflow-hidden bg-navy px-6 py-8 text-white sm:px-10 sm:py-10 lg:min-h-svh lg:flex-1 lg:px-14 lg:py-12">
        <svg
          aria-hidden="true"
          viewBox="0 0 720 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="absolute inset-0 size-full"
        >
          <g className="stroke-navy-stroke" strokeWidth={18}>
            <path d="M-40 700L420 120" />
            <path d="M160 960L760 200" />
          </g>
          <g className="stroke-navy-stroke-2" strokeWidth={3}>
            <path d="M380 120h120M440 120v220M380 340h120" />
            <path d="M560 420h120M620 420v220M560 640h120" />
          </g>
        </svg>

        <div className="relative flex items-center gap-3.5">
          <LogoMark className="size-11 rounded-[10px] text-[22px] sm:size-[52px] sm:text-[26px]" />
          <div>
            <div className="font-heading text-[22px] font-bold tracking-[0.5px] sm:text-[26px]">
              LAXMI ASSOCIATES
            </div>
            <div className="text-sm text-navy-sub">
              Steel fabrication · Structures · Metro works
            </div>
          </div>
        </div>

        <div className="relative max-w-[480px]">
          <h1 className="m-0 text-[36px] leading-[1.05] font-bold sm:text-[44px] lg:text-[52px]">
            Every beam, every weld, every deadline. Tracked.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-navy-text sm:text-[17px]">
            Plan projects and follow work on the shop floor and on site.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-navy-sub">
          <span>Fabrication</span>
          <span>QC and NDT</span>
          <span>Painting</span>
          <span>Site erection</span>
        </div>
      </section>

      {/* Sign-in form */}
      <section className="flex flex-1 items-start justify-center px-6 py-10 lg:items-center lg:py-12">
        <SignInForm />
      </section>
    </div>
  );
}
