import type { ReactNode } from "react";

import { tdClass, thClass, TableScroll } from "@/components/kit/page";
import {
  crore,
  grouped,
  marginNote,
  rupees,
  type FeasibilityInputs,
  type FeasibilityResult,
} from "@/lib/feasibility";
import { cn } from "@/lib/utils";

type Row = [label: ReactNode, basis: ReactNode, value: ReactNode];

/** The two working tables (BUA and fees), shared by the calculator and the printed report. */
export function buaRows(r: FeasibilityResult, v: FeasibilityInputs): Row[] {
  const deductions = [
    r.dp ? `${grouped(r.dp)} DP road` : "",
    r.res ? `${grouped(r.res)} reservation` : "",
  ].filter(Boolean);
  return [
    ["Net plot area", [grouped(r.plot), ...deductions].join(" − "), grouped(r.net)],
    ["Basic FSI", `${v.basicFsi} × net plot`, grouped(r.basic)],
    ["Paid (premium) FSI", `${v.paidFsi} × net plot`, grouped(r.paid)],
    ["TDR", `${v.tdrFsi} × net plot`, grouped(r.tdr)],
    ["Ancillary FSI", `${v.ancillaryPct}% of above`, grouped(r.ancillary)],
    [<b key="t">Total permissible BUA</b>, "", <b key="v">{grouped(r.bua)}</b>],
  ];
}

export function feeRows(r: FeasibilityResult, v: FeasibilityInputs): Row[] {
  return [
    ["Scrutiny fee", `${grouped(r.bua)} sq m × ₹${v.scrutinyRate}`, rupees(r.fees.scrutiny)],
    ["Development charges", `${grouped(r.bua)} sq m × ₹${v.devRate}`, rupees(r.fees.development)],
    ["Premium (paid) FSI", `${grouped(r.paid)} sq m × ₹${v.premiumRate}`, rupees(r.fees.premium)],
    ["Ancillary FSI premium", `${grouped(r.ancillary)} sq m × ₹${v.ancillaryRate}`, rupees(r.fees.ancillary)],
    ["Labour welfare cess", `${v.cessPct}% of construction cost`, rupees(r.fees.cess)],
    ["Other (NOCs, tree, water)", "lump sum", rupees(r.fees.other)],
    [<b key="t">Total statutory fees</b>, "", <b key="v">{rupees(r.feeTotal)}</b>],
  ];
}

export function WorkTable({
  head,
  rows,
  compact = false,
}: {
  head: [string, string, string];
  rows: Row[];
  compact?: boolean;
}) {
  const td = cn(tdClass, compact && "text-[12.5px]");
  return (
    <TableScroll>
      <table className="w-full min-w-[440px] border-collapse">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} className={cn(thClass, i === 2 && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b, c], i) => (
            <tr key={i}>
              <td className={td}>{a}</td>
              <td className={cn(td, "text-ink-muted")}>{b}</td>
              <td className={cn(td, "text-right tabular-nums")}>{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}

/** Navy band with the three headline numbers. */
export function HeadlineBand({ r }: { r: FeasibilityResult }) {
  const items = [
    ["Total permissible BUA", `${grouped(r.bua)} sq m`, `${grouped(r.buaSqft)} sq ft · effective FSI ${r.effectiveFsi.toFixed(2)}`, false],
    ["Gross profit", crore(r.profit), `on revenue ${crore(r.revenue)}`, false],
    ["Margin", `${r.margin.toFixed(1)}%`, marginNote(r), r.gap < 0],
  ] as const;
  return (
    <section
      aria-label="Result"
      className="grid grid-cols-1 gap-4 rounded-xl bg-navy px-[22px] py-5 text-white sm:grid-cols-3 print:border print:border-navy"
    >
      {items.map(([label, value, sub, warn]) => (
        <div key={label}>
          <div className="text-[12.5px] text-brand-light">{label}</div>
          <div className="font-heading text-[28px] font-bold">{value}</div>
          <div className={cn("text-[12.5px]", warn ? "text-[#F6C7A0]" : "text-navy-text")}>{sub}</div>
        </div>
      ))}
    </section>
  );
}

function Lines({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <h3 className="mt-0 mb-2 text-base">{title}</h3>
      {rows.map(([k, val]) => (
        <div key={k} className="flex justify-between gap-3 py-1 text-[13.5px]">
          <span>{k}</span>
          <b className="tabular-nums">{val}</b>
        </div>
      ))}
    </div>
  );
}

/** Cost and Revenue boxes side by side. */
export function CostRevenue({ r, v }: { r: FeasibilityResult; v: FeasibilityInputs }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Lines
        title="Cost"
        rows={[
          ["Construction", crore(r.construction)],
          ["Land", crore(r.land)],
          ["TDR purchase", crore(r.tdrCost)],
          ["Statutory fees", crore(r.feeTotal)],
          ["Total cost", crore(r.cost)],
        ]}
      />
      <Lines
        title="Revenue"
        rows={[
          ["Saleable area", `${grouped(r.saleable)} sq ft`],
          ["Sale rate", `₹${v.saleRate} / sq ft`],
          ["Revenue", crore(r.revenue)],
          ["Profit", crore(r.profit)],
          ["Margin", `${r.margin.toFixed(1)}%`],
        ]}
      />
    </div>
  );
}
