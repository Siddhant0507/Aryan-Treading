import { cn } from "@/lib/utils";

/** Drawn stand-ins for uploaded pictures (sample data has no real files). */

export type PictureKind = "map" | "dp" | "site";

export function SitePicture({
  kind,
  label,
  className,
}: {
  kind: PictureKind;
  label?: string;
  className?: string;
}) {
  const shared = {
    role: "img" as const,
    viewBox: "0 0 260 150",
    className: cn("block w-full rounded-lg", className),
  };
  if (kind === "map") {
    return (
      <svg {...shared} aria-label={label ?? "Google Map screenshot of the site"}>
        <rect width="260" height="150" fill="#E8EFE4" />
        <path d="M0 93L260 63" stroke="#FFFFFF" strokeWidth="14" />
        <path d="M78 0L109.2 150" stroke="#FFFFFF" strokeWidth="9" />
        <path d="M182 0L161.2 150" stroke="#F6D88A" strokeWidth="7" />
        <rect x="119.6" y="18" width="36.4" height="33" fill="#CFDCC6" />
        <path
          d="M135.2 30c-8 0-14 6-14 14 0 10 14 24 14 24s14-14 14-24c0-8-6-14-14-14z"
          fill="#D93025"
        />
        <circle cx="135.2" cy="44" r="5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (kind === "dp") {
    return (
      <svg {...shared} aria-label={label ?? "DP plan extract"}>
        <rect width="260" height="150" fill="#FBF7EA" />
        <rect x="20" y="16" width="98.8" height="60" fill="#F7E08F" stroke="#B59B3A" />
        <rect x="143" y="16" width="98.8" height="60" fill="#F7E08F" stroke="#B59B3A" />
        <rect x="20" y="99" width="72.8" height="39" fill="#B8DDB0" stroke="#5E9A52" />
        <rect x="98.8" y="99" width="143" height="39" fill="#F2B8B8" stroke="#B85A5A" />
        <path d="M0 84H260" stroke="#9A9A9A" strokeWidth="10" />
        <path d="M124.8 0V84" stroke="#9A9A9A" strokeWidth="6" />
        <rect
          x="156"
          y="26"
          width="41.6"
          height="30"
          fill="none"
          stroke="#D93025"
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
        <text x="161.2" y="79.5" fontFamily="Inter, sans-serif" fontSize="9" fill="#555">
          18 m DP road
        </text>
      </svg>
    );
  }
  return (
    <svg {...shared} aria-label={label ?? "Site photo"}>
      <rect width="260" height="150" fill="#D9D4CB" />
      <path d="M0 112.5h260v37.5H0z" fill="#B8AE9E" />
      <path d="M65 112.5V52.5h130v60" fill="#C9C1B4" stroke="#8E8677" />
      <path d="M65 82.5h130M109.2 52.5v60M150.8 52.5v60" stroke="#8E8677" />
    </svg>
  );
}

/** Line drawing of a building on a grid, behind the dashboard greeting. */
export function HeroLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="420"
      height="200"
      viewBox="0 0 420 200"
      fill="none"
      className={cn("pointer-events-none absolute top-0 right-0", className)}
    >
      <g stroke="#33465C" strokeWidth="1.5">
        <path d="M160 180l90-70 90 70M190 180v-50h40v50M280 180v-40h40v40M120 180h280" />
        <path
          d="M40 40h360M40 80h360M80 0v200M160 0v200M240 0v200M320 0v200"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}
