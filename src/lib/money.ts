const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 185000 → "₹1,85,000" */
export const formatRupees = (amount: number) => rupees.format(amount);

/** For figure cards: 1125000 → "₹11.25 L", 21000000 → "₹2.1 Cr" */
export function shortRupees(amount: number) {
  if (amount >= 1e7) return `${rupees.format(amount / 1e7)} Cr`;
  if (amount >= 1e5) return `${rupees.format(amount / 1e5)} L`;
  return rupees.format(amount);
}
