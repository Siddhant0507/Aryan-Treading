import type { Metadata } from "next";
import Link from "next/link";

import { FeasibilityHeader } from "@/components/feasibility/feasibility-header";
import { TrashIcon } from "@/components/icons";
import { Tag } from "@/components/kit/badges";
import { buttonClass, iconButtonClass } from "@/components/kit/buttons";
import { PageMain } from "@/components/kit/page";
import type { Tone } from "@/components/kit/tone";
import { FormDialog } from "@/components/shared/form-dialog";

export const metadata: Metadata = { title: "Saved feasibility reports" };

const saved: { title: string; regime: string; tone: Tone; plot: string; bua: string; date: string }[] = [
  { title: "Mr. Vinod Joshi · Ravet plot", regime: "UDCPR", tone: "gold", plot: "Zone R2 · Road 12 m · Plot 1,000 sq m", bua: "3,386 sq m", date: "26 Dec" },
  { title: "Kale family · Chikhali", regime: "PCMC", tone: "info", plot: "Zone R1 · Road 9 m · Plot 650 sq m", bua: "1,768 sq m", date: "19 Dec" },
  { title: "Gurav Developers · Marunji", regime: "PMRDA", tone: "purple", plot: "Zone R2 · Road 15 m · Plot 2,400 sq m", bua: "7,430 sq m", date: "11 Dec" },
  { title: "Jejuri commercial plot", regime: "Nagar Parishad", tone: "teal", plot: "Zone C1 · Road 18 m · Plot 800 sq m", bua: "2,050 sq m", date: "02 Dec" },
];

/** 11.2 Saved feasibility reports. */
export default function SavedFeasibilityPage() {
  return (
    <PageMain>
      <FeasibilityHeader />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {saved.map((s) => (
          <article key={s.title} className="flex flex-col gap-2.5 rounded-xl border border-line bg-white p-[18px]">
            <div className="flex justify-between gap-2">
              <b className="text-[15px]">{s.title}</b>
              <Tag tone={s.tone}>{s.regime}</Tag>
            </div>
            <div className="text-[13px] leading-[1.7] text-ink-muted">
              {s.plot}
              <br />
              Total BUA <b className="text-ink">{s.bua}</b> · saved {s.date}
            </div>
            <div className="flex gap-2">
              <Link href="/admin/feasibility" className={buttonClass("primary", "sm")}>
                Open
              </Link>
              <Link href="/admin/feasibility/report" className={buttonClass("outline", "sm")}>
                Print
              </Link>
              <span className="flex-1" />
              <FormDialog
                trigger={
                  <button
                    type="button"
                    aria-label={`Delete ${s.title}`}
                    className={iconButtonClass("border border-line bg-white text-danger hover:text-danger")}
                  >
                    <TrashIcon size={16} />
                  </button>
                }
                title="Delete this report?"
                width={480}
                confirmLabel="Delete report"
                confirmFeature="Deleting feasibility reports"
                confirmVariant="danger"
              >
                <p className="m-0 text-sm leading-[1.55] text-ink-body">
                  The saved feasibility for {s.title} will be removed.
                </p>
              </FormDialog>
            </div>
          </article>
        ))}
      </div>
    </PageMain>
  );
}
