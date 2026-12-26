import type { Metadata } from "next";

import { FeasibilityCalculator } from "@/components/feasibility/feasibility-calculator";
import { FeasibilityHeader } from "@/components/feasibility/feasibility-header";
import { PageMain } from "@/components/kit/page";

export const metadata: Metadata = { title: "Feasibility calculator" };

/** 11.1 Feasibility calculator. */
export default function FeasibilityPage() {
  return (
    <PageMain>
      <FeasibilityHeader />
      <FeasibilityCalculator />
    </PageMain>
  );
}
