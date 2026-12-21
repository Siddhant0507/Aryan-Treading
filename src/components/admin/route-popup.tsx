"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * A page drawn as a popup over another screen (the task detail over the
 * board). The page behind is inert; Escape or a click on the dimmed area goes
 * back to `closeHref`.
 */
export function RoutePopup({
  label,
  closeHref,
  behind,
  children,
}: {
  label: string;
  closeHref: string;
  behind: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !document.querySelector("[role=dialog][data-state=open]")
      ) {
        router.push(closeHref);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [router, closeHref]);

  return (
    <>
      <div inert className="contents">
        {behind}
      </div>
      <div
        className="fixed inset-0 z-40 overflow-y-auto bg-[rgba(15,23,32,0.6)] p-2 sm:px-6 sm:pt-10 sm:pb-6"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) router.push(closeHref);
        }}
      >
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className="mx-auto w-full max-w-[1080px] overflow-hidden rounded-[14px] bg-white text-ink shadow-[0_24px_48px_rgba(15,23,32,0.3)] outline-none"
        >
          {children}
        </div>
      </div>
    </>
  );
}
