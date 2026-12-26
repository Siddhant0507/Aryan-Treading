import { PageHeader } from "@/components/kit/page";
import { SectionTabs } from "@/components/kit/section-tabs";

const sections = [
  { href: "/admin/feasibility", label: "New calculation" },
  { href: "/admin/feasibility/saved", label: "Saved reports" },
];

export function FeasibilityHeader() {
  return (
    <>
      <PageHeader
        eyebrow="FSI, TDR, paid FSI, costs, profit and challans · Maharashtra"
        title="Feasibility calculator"
      />
      <SectionTabs items={sections} />
    </>
  );
}
