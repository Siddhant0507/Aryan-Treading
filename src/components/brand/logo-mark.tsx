import { cn } from "@/lib/utils";

/** The orange "AT" square from the design. Size it with the className (width, height, radius, text size). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center bg-brand font-heading font-bold text-white",
        className,
      )}
    >
      AT
    </div>
  );
}
