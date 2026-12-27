"use client";

import { useSyncExternalStore } from "react";

import { formatDate, type DateStyle } from "@/lib/today";

/** Checks every minute, so a page left open moves on at midnight. */
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

/** Today's date. Empty in prerendered HTML, which could be days old; the browser fills it in. */
export function useToday(style: DateStyle): string {
  return useSyncExternalStore(
    subscribe,
    () => formatDate(new Date(), style),
    () => "",
  );
}

export function TodayText({ style }: { style: DateStyle }) {
  // The no-break space keeps the line's height until the date appears.
  return useToday(style) || "\u00a0";
}
