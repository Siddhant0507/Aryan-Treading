/** Government fees and challans per project, as on the Fees page. */

export type FeeStatus = "Paid" | "Pending" | "Overdue";

export type Fee = {
  id: string;
  projectId: string;
  name: string;
  amount: string;
  due: string;
  paidOn?: string;
  receipt?: string;
  status: FeeStatus;
};

export const fees: Fee[] = [
  { id: "f1", projectId: "sharma-residence", name: "Scrutiny fee", amount: "₹38,400", due: "21 Nov", paidOn: "21 Nov", receipt: "SC-88213", status: "Paid" },
  { id: "f2", projectId: "sharma-residence", name: "Water NOC fee", amount: "₹12,000", due: "10 Dec", paidOn: "09 Dec", receipt: "WN-10442", status: "Paid" },
  { id: "f3", projectId: "sharma-residence", name: "Drainage NOC fee", amount: "₹9,500", due: "15 Dec", paidOn: "15 Dec", receipt: "DR-7731", status: "Paid" },
  { id: "f4", projectId: "sharma-residence", name: "Development charges", amount: "₹1,85,000", due: "05 Jan", status: "Pending" },
  { id: "f5", projectId: "hinjewadi-it-park", name: "Building permission scrutiny", amount: "₹2,10,000", due: "02 Oct", paidOn: "30 Sep", receipt: "PM-55120", status: "Paid" },
  { id: "f6", projectId: "hinjewadi-it-park", name: "Premium FSI challan", amount: "₹1,40,000", due: "22 Dec", status: "Overdue" },
  { id: "f7", projectId: "hinjewadi-it-park", name: "Plinth inspection fee", amount: "₹15,000", due: "10 Jan", status: "Pending" },
  { id: "f8", projectId: "saswad-complex", name: "OC scrutiny fee", amount: "₹60,000", due: "02 Jan", status: "Pending" },
  { id: "f9", projectId: "saswad-complex", name: "Final tax dues", amount: "₹28,600", due: "18 Dec", paidOn: "18 Dec", receipt: "NP-2290", status: "Paid" },
];

export const feeTotals = {
  total: "₹11.25 L",
  paid: "₹7.40 L",
  pending: "₹2.45 L",
  overdue: "₹1.40 L",
  /** Pending plus overdue, as the dashboard shows it. */
  outstanding: "₹3.85 L",
  paidPercent: 66,
  projects: 6,
  receipts: 14,
  pendingEntries: 5,
};

/** The type whose name is typed in. */
export const otherFee = "Other";

export const feeTypes = [
  "Development charges",
  "Scrutiny fee",
  "Premium FSI challan",
  "Water NOC fee",
  "Drainage NOC fee",
  "Fire NOC fee",
  "Labour cess",
  "OC fee",
  otherFee,
];

export const feeStatusTone = {
  Paid: "success",
  Pending: "locked",
  Overdue: "danger",
} as const;

export function feesFor(projectId: string) {
  return fees.filter((f) => f.projectId === projectId);
}
