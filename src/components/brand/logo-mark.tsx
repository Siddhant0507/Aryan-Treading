import { cn } from "@/lib/utils";

/** The "LA" company mark on a white tile. Size it with the className (width, height, radius). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        // No percentage padding here: it resolves against the parent's width, not the tile's.
        "flex shrink-0 items-center justify-center overflow-hidden bg-white",
        className,
      )}
    >
      {/* Plain <img>: a tiny static file, served as is without the image optimizer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-mark.png"
        alt=""
        width={256}
        height={256}
        className="block h-[86%] w-[86%] object-contain"
      />
    </div>
  );
}
