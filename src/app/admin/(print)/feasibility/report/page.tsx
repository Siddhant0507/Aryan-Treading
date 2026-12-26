import type { Metadata } from "next";

import { buaRows, feeRows } from "@/components/feasibility/feasibility-results";
import {
  Letterhead,
  ReportFooter,
  ReportFrame,
  ReportSection,
  ReportTable,
} from "@/components/reports/report-kit";
import { admin } from "@/lib/data/staff";
import { calcFeasibility, crore, defaultInputs, grouped } from "@/lib/feasibility";

export const metadata: Metadata = { title: "Feasibility report" };

/** 11.3 Printable feasibility report (the sample calculation). */
export default function FeasibilityReportPage() {
  const v = defaultInputs;
  const r = calcFeasibility(v);
  const [client, site] = v.client.split(" · ");
  const zone = v.zone.split(" ").pop();
  const road = v.road.split(" ")[0];

  const summary = [
    ["Total BUA", `${grouped(r.bua)} sq m`],
    ["Total cost", crore(r.cost)],
    ["Revenue", crore(r.revenue)],
    ["Profit · margin", `${crore(r.profit)} · ${r.margin.toFixed(1)}%`],
  ];

  return (
    <ReportFrame backHref="/admin/feasibility" backLabel="Back to calculator">
      <Letterhead title="Feasibility report" />
      <div>
        <h1 className="m-0 text-[28px]">Development feasibility: {site ?? client}</h1>
        <div className="mt-1 text-[13px] text-ink-muted">
          Prepared for {client} · Regime: {v.regime} · Zone {zone} · Road {road} m · Plot{" "}
          {grouped(r.plot)} sq m
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {summary.map(([k, val]) => (
          <div key={k} className="rounded-lg border border-line p-3">
            <div className="text-[11.5px] text-ink-muted">{k}</div>
            <div className="font-heading text-[19px] font-bold">{val}</div>
          </div>
        ))}
      </div>

      <ReportSection title="Permissible built-up area">
        <ReportTable head={["Component", "Basis", "Area (sq m)"]} rows={buaRows(r, v)} />
      </ReportSection>
      <ReportSection title="Statutory fees and challans">
        <ReportTable head={["Fee / challan", "Calculation", "Amount"]} rows={feeRows(r, v)} />
      </ReportSection>
      <ReportSection title="Cost and profitability">
        <ReportTable
          head={["Item", "Amount"]}
          rows={[
            [`Construction cost (₹${v.constructionRate} / sq ft)`, crore(r.construction)],
            ["Land cost", crore(r.land)],
            ["TDR purchase", crore(r.tdrCost)],
            ["Statutory fees", crore(r.feeTotal)],
            [<b key="t">Total cost</b>, <b key="v">{crore(r.cost)}</b>],
            [`Revenue (${grouped(r.saleable)} sq ft × ₹${v.saleRate})`, crore(r.revenue)],
            [<b key="t">Gross profit</b>, <b key="v">{`${crore(r.profit)} (${r.margin.toFixed(1)}%)`}</b>],
          ]}
        />
      </ReportSection>

      <p className="m-0 text-[11.5px] leading-relaxed text-ink-muted">
        Disclaimer: figures are estimates based on the regulations and rates stated above as of
        the report date. Final FSI, TDR and fees depend on the authority&apos;s scrutiny and the
        circulars in force. Market rates may change.
      </p>
      <ReportFooter left={`${admin.name}, Principal architect · CoA reg. CA/2009/45xxx`} />
    </ReportFrame>
  );
}
