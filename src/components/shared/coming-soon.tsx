"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { Slot } from "radix-ui";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * "In development" popup for buttons and links whose screen or feature isn't built yet.
 * One dialog for the whole app; open it with <ComingSoon feature="…"> or useComingSoon().
 */

const ComingSoonContext = createContext<(feature: string) => void>(() => {});

export function useComingSoon() {
  return useContext(ComingSoonContext);
}

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [feature, setFeature] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback((name: string) => {
    setFeature(name);
    setOpen(true);
  }, []);

  return (
    <ComingSoonContext.Provider value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 rounded-xl border-line p-0 sm:max-w-[420px]">
          <div className="flex flex-col items-start gap-4 p-6">
            <div
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-[10px] bg-brand-soft text-brand"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M2 20h20" />
                <path d="M5 20V9l7-5 7 5v11" />
                <path d="M9 20v-6h6v6" />
                <path d="M3 9h18" />
              </svg>
            </div>
            <DialogHeader className="gap-1.5 text-left">
              <DialogTitle className="font-heading text-2xl font-bold text-ink">
                {feature ?? "This feature"} is in development
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-relaxed text-ink-muted">
                We&apos;re still building this part of the Laxmi Associates
                tracker. It will be available in an upcoming update.
              </DialogDescription>
            </DialogHeader>
            <span className="inline-flex items-center gap-2 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-warn">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-warn"
              />
              Coming soon
            </span>
          </div>
          <DialogFooter className="m-0 rounded-b-xl border-t border-line-soft bg-panel px-6 py-4">
            <DialogClose asChild>
              <Button className="h-11 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover">
                Got it
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ComingSoonContext.Provider>
  );
}

/**
 * Wraps a single button or link. Clicking it opens the "in development" popup
 * instead of navigating or submitting.
 */
export function ComingSoon({
  feature,
  children,
}: {
  feature: string;
  children: ReactNode;
}) {
  const show = useComingSoon();
  return (
    <Slot.Root
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        show(feature);
      }}
    >
      {children}
    </Slot.Root>
  );
}
