import Link from "next/link";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo-mark";
import { PrintButton } from "@/components/reports/print-button";
import { TodayText } from "@/components/shared/today";
import { firm } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

/** Grey backdrop with a toolbar (Back, Save as PDF) around one A4-like sheet. Prints as the sheet alone. */
export function ReportFrame({
  backHref,
  backLabel,
  children,
}: {
  backHref: string;
  backLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-ink-faint pb-10 print:bg-white print:p-0">
      <div className="sticky top-0 z-10 flex flex-wrap justify-center gap-3 bg-ink-body p-4 print:hidden">
        <Link
          href={backHref}
          className="inline-flex h-11 items-center rounded-lg border border-white/30 px-[18px] text-sm font-semibold text-white no-underline hover:bg-white/10 hover:text-white"
        >
          {backLabel}
        </Link>
        <PrintButton />
      </div>
      <article className="mx-auto mt-6 flex w-full max-w-[880px] flex-col gap-[22px] bg-white px-5 py-8 text-ink sm:px-14 sm:py-12 print:mt-0 print:max-w-none print:p-0">
        {children}
      </article>
    </div>
  );
}

/** Firm letterhead with the report name and date on the right. */
export function Letterhead({ title }: { title: string }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b-[3px] border-brand pb-4">
      <div className="flex items-center gap-3.5">
        <LogoMark className="size-12 rounded-lg border border-line" />
        <div>
          <div className="font-heading text-[22px] font-bold">{firm.fullName}</div>
          <div className="text-xs text-ink-muted">
            Architects and approval consultants · Pimpri Chinchwad, Pune
          </div>
        </div>
      </div>
      <div className="text-right text-xs text-ink-muted">
        {title}
        <br />
        <b className="text-ink"><TodayText style="short" /></b>
      </div>
    </header>
  );
}

export function ReportSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("break-inside-avoid", className)}>
      <h2 className="mt-0 mb-2 text-[17px]">{title}</h2>
      {children}
    </section>
  );
}

export const reportTh =
  "border-b border-line pr-3 pb-2.5 text-left text-xs font-semibold tracking-[0.4px] text-ink-muted uppercase";
export const reportTd = "border-b border-line-soft py-3 pr-3 align-middle text-[12.5px]";

/** Simple table for reports: header row and string or node cells. */
export function ReportTable({
  head,
  rows,
}: {
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className={reportTh}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={reportTd}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReportFooter({ left }: { left: string }) {
  return (
    <footer className="mt-auto flex justify-between gap-3 border-t border-line pt-3 text-[11px] text-ink-faint">
      <span>{left}</span>
      <span>Page 1 of 1</span>
    </footer>
  );
}
