/** "long": Sunday, 27 December 2026 · "day": Sunday, 27 Dec · "short": 27 Dec 2026 */
export type DateStyle = "long" | "day" | "short";

/** The day in India as YYYY-MM-DD, as the database writes dates. */
export function indiaDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** A date as the office reads it, always in India time. */
export function formatDate(date: Date, style: DateStyle): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  const dayMonth = `${get("day")} ${get("month")}`;
  if (style === "short") return `${dayMonth} ${get("year")}`;
  if (style === "day") return `${get("weekday")}, ${dayMonth}`;
  return `${get("weekday")}, ${dayMonth} ${get("year")}`;
}
