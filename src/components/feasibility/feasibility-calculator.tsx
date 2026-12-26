"use client";

import Link from "next/link";
import { useState } from "react";

import { FeasibilityForm } from "@/components/feasibility/feasibility-form";
import {
  buaRows,
  CostRevenue,
  feeRows,
  HeadlineBand,
  WorkTable,
} from "@/components/feasibility/feasibility-results";
import { PrintIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { ComingSoon } from "@/components/shared/coming-soon";
import { calcFeasibility, defaultInputs, summaryText } from "@/lib/feasibility";

/** 11.1 Inputs on the left; results update as you type. */
export function FeasibilityCalculator() {
  const [values, setValues] = useState(defaultInputs);
  const [copied, setCopied] = useState(false);
  const r = calcFeasibility(values);

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <FeasibilityForm
        values={values}
        set={(patch) => {
          setCopied(false);
          setValues((v) => ({ ...v, ...patch }));
        }}
      />
      <div className="flex flex-col gap-4 xl:sticky xl:top-6">
        <HeadlineBand r={r} />
        <Card className="px-5 py-[18px] sm:p-[18px_20px]">
          <h2 className="mt-0 mb-3 text-[19px]">Built-up area breakdown</h2>
          <WorkTable head={["Component", "Basis", "Area (sq m)"]} rows={buaRows(r, values)} />
        </Card>
        <Card className="px-5 py-[18px] sm:p-[18px_20px]">
          <h2 className="mt-0 mb-3 text-[19px]">Statutory fees and challans</h2>
          <WorkTable head={["Fee / challan", "Calculation", "Amount"]} rows={feeRows(r, values)} />
        </Card>
        <CostRevenue r={r} v={values} />
        <div className="rounded-lg bg-warn-soft px-3 py-2.5 text-[13px] text-[#6B3D06]">
          ⚠ Sample preset values. Check FSI, TDR, paid FSI and fee rates against the current
          UDCPR and local circulars before sending to a client.
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/feasibility/report" className={buttonClass("primary")}>
            <PrintIcon size={16} />
            Print feasibility report
          </Link>
          <ComingSoon feature="Saving feasibility reports">
            <button type="button" className={buttonClass("gold")}>
              Save report
            </button>
          </ComingSoon>
          <button
            type="button"
            className={buttonClass("outline")}
            onClick={() =>
              void navigator.clipboard?.writeText(summaryText(values, r)).then(() => setCopied(true))
            }
          >
            {copied ? "Copied" : "Copy summary"}
          </button>
        </div>
      </div>
    </div>
  );
}
