"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

/** Underlined sub-tabs between related pages (Staff / Allot work, New calculation / Saved). */
export function SectionTabs({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="flex overflow-x-auto border-b border-line">
      {items.map((s) => {
        const on = path === s.href;
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "mr-[22px] shrink-0 border-b-2 px-0.5 py-2.5 text-sm no-underline",
              on
                ? "border-brand font-semibold text-ink hover:text-ink"
                : "border-transparent font-medium text-ink-muted hover:text-ink",
            )}
          >
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
