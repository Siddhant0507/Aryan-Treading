"use client";

import { createContext, Suspense, use, type ReactNode } from "react";

const WarningCountContext = createContext<Promise<number> | null>(null);

/** Set by the admin and staff layouts. The promise isn't awaited, so the page doesn't wait for it. */
export function WarningCountProvider({
  count,
  children,
}: {
  count: Promise<number>;
  children: ReactNode;
}) {
  return <WarningCountContext value={count}>{children}</WarningCountContext>;
}

function Count({ className }: { className: string }) {
  const promise = use(WarningCountContext);
  const count = promise ? use(promise) : 0;
  if (count === 0) return null;
  return (
    <span className={className}>
      {count}
      <span className="sr-only"> need attention</span>
    </span>
  );
}

/** Number of overdue and urgent tasks. Nothing while loading or when there are none. */
export function WarningCount({ className }: { className: string }) {
  return (
    <Suspense>
      <Count className={className} />
    </Suspense>
  );
}
