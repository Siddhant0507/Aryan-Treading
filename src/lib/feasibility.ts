/**
 * Feasibility calculator (11.1). Inputs are kept as typed strings so the form
 * can hold "1,000" or a half-typed "0."; `calcFeasibility` parses them.
 * The defaults are the design's sample preset and give the drawn figures.
 */

export const SQFT_PER_SQM = 10.764;

export const regimes = ["UDCPR", "PMC", "PCMC", "PMRDA", "Nagar Parishad"] as const;

export const roadWidths = [
  "12 m to below 15 m",
  "9 m to below 12 m",
  "15 m to below 24 m",
  "24 m to below 30 m",
  "30 m and above",
];
export const zones = ["Residential R2", "Residential R1", "Commercial C1", "Industrial I1"];
export const plotTypes = ["Regular", "Corner (+5%)", "Amalgamated", "Cluster"];
export const cityClasses = ["Pune region, class A", "Class B", "Class C"];

export const defaultInputs = {
  client: "Mr. Vinod Joshi · Ravet plot",
  regime: "UDCPR" as (typeof regimes)[number],
  road: roadWidths[0],
  zone: zones[0],
  plotType: plotTypes[0],
  cityClass: cityClasses[0],
  plotSqm: "1,000",
  dpRoad: "80",
  reservation: "0",
  basicFsi: "1.10",
  paidFsi: "0.50",
  tdrFsi: "0.70",
  ancillaryPct: "60",
  constructionRate: "2,800",
  saleRate: "8,500",
  landCostL: "600",
  saleablePct: "75",
  tdrRate: "22,000",
  targetMargin: "20",
  scrutinyRate: "25",
  devRate: "500",
  premiumRate: "6,200",
  ancillaryRate: "3,100",
  cessPct: "1",
  otherL: "3.00",
};

export type FeasibilityInputs = typeof defaultInputs;
export type NumericField = Exclude<
  keyof FeasibilityInputs,
  "client" | "regime" | "road" | "zone" | "plotType" | "cityClass"
>;

export const num = (s: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function calcFeasibility(i: FeasibilityInputs) {
  const plot = num(i.plotSqm);
  const dp = num(i.dpRoad);
  const res = num(i.reservation);
  const net = plot - dp - res;
  const basic = Math.round(num(i.basicFsi) * net);
  const paid = Math.round(num(i.paidFsi) * net);
  const tdr = Math.round(num(i.tdrFsi) * net);
  const ancillary = Math.round((num(i.ancillaryPct) / 100) * (basic + paid + tdr));
  const bua = basic + paid + tdr + ancillary;
  const buaSqft = bua * SQFT_PER_SQM;

  const construction = buaSqft * num(i.constructionRate);
  const fees = {
    scrutiny: bua * num(i.scrutinyRate),
    development: bua * num(i.devRate),
    premium: paid * num(i.premiumRate),
    ancillary: ancillary * num(i.ancillaryRate),
    cess: Math.round(construction * (num(i.cessPct) / 100)),
    other: num(i.otherL) * 1e5,
  };
  const feeTotal = Object.values(fees).reduce((a, b) => a + b, 0);
  const land = num(i.landCostL) * 1e5;
  const tdrCost = tdr * num(i.tdrRate);
  const cost = construction + land + tdrCost + feeTotal;

  const saleable = Math.round(buaSqft * (num(i.saleablePct) / 100));
  const revenue = saleable * num(i.saleRate);
  const profit = revenue - cost;
  const margin = revenue ? (profit / revenue) * 100 : 0;
  const target = num(i.targetMargin);

  return {
    plot, dp, res, net, basic, paid, tdr, ancillary, bua, buaSqft,
    effectiveFsi: plot ? bua / plot : 0,
    construction, fees, feeTotal, land, tdrCost, cost,
    saleable, revenue, profit, margin, target,
    gap: Math.round((margin - target) * 10) / 10,
  };
}

export type FeasibilityResult = ReturnType<typeof calcFeasibility>;

/** Indian digit grouping: 16,93,000. */
export const grouped = (n: number, digits = 0) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const rupees = (n: number) => `₹${grouped(Math.round(n))}`;

/** ₹4.62 Cr, or ₹98.87 L below a crore. */
export const crore = (n: number) =>
  Math.abs(n) >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${(n / 1e5).toFixed(2)} L`;

export function marginNote(r: FeasibilityResult) {
  if (r.gap >= 0) return `Meets ${r.target}% target`;
  return `Below ${r.target}% target by ${Math.abs(r.gap).toFixed(1)} pts`;
}

/** Copy-ready plain-text summary. */
export function summaryText(i: FeasibilityInputs, r: FeasibilityResult) {
  return [
    `Feasibility · ${i.client} · ${i.regime}`,
    `Plot ${grouped(r.plot)} sq m, net ${grouped(r.net)} sq m`,
    `Total permissible BUA ${grouped(r.bua)} sq m (${grouped(r.buaSqft)} sq ft), effective FSI ${r.effectiveFsi.toFixed(2)}`,
    `Statutory fees ${rupees(r.feeTotal)}`,
    `Total cost ${crore(r.cost)} · Revenue ${crore(r.revenue)}`,
    `Profit ${crore(r.profit)} · Margin ${r.margin.toFixed(1)}%`,
  ].join("\n");
}
