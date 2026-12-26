import { LogoMark } from "@/components/brand/logo-mark";
import { firm } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

/** Logo with "Laxmi Associates / and Consultants", for the dark sidebar and top bars. */
export function BrandBlock({
  compact = false,
  tagline = firm.tagline,
  className,
}: {
  compact?: boolean;
  /** Gold line under the name ("and Consultants", "Staff workspace"). */
  tagline?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <LogoMark className={compact ? "size-9 rounded-md" : "size-10 rounded-lg"} />
      <div className="flex min-w-0 flex-col">
        <span className="font-heading text-[17px] leading-[1.15] font-bold text-white">
          {firm.name}
        </span>
        <span className="text-xs text-brand-light">{tagline}</span>
      </div>
    </div>
  );
}
