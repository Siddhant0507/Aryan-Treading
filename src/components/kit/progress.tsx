import { toneFill, type Tone } from "@/components/kit/tone";
import { cn } from "@/lib/utils";

/** Thin bar on the warm track. Gold by default, green at 100%. */
export function Bar({
  value,
  tone,
  height = 6,
  label = "Progress",
  className,
}: {
  value: number;
  tone?: Tone;
  height?: 5 | 6 | 8;
  label?: string;
  className?: string;
}) {
  const fill = toneFill[tone ?? (value >= 100 ? "success" : "gold")];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("w-full rounded-full bg-track", className)}
      style={{ height }}
    >
      <div
        className="rounded-full"
        style={{ width: `${Math.min(100, value)}%`, height, background: fill }}
      />
    </div>
  );
}

/** Bar with the percentage to its right, as in the approvals table. */
export function BarWithValue({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-[110px] items-center gap-2", className)}>
      <Bar value={value} label={label} />
      <b className="text-[13px]">{value}%</b>
    </div>
  );
}

/** Donut with the percentage in the middle (dashboard figures, fees). */
export function Ring({
  value,
  tone = "gold",
  size = 64,
  label,
}: {
  value: number;
  tone?: Tone;
  size?: 64 | 84;
  label?: string;
}) {
  const r = size === 64 ? 28 : 38;
  const c = size / 2;
  const length = 2 * Math.PI * r;
  const filled = (length * Math.min(100, value)) / 100;
  return (
    <svg
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="flex-none"
    >
      <circle cx={c} cy={c} r={r} stroke="#ECE8E1" strokeWidth={8} fill="none" />
      <circle
        cx={c}
        cy={c}
        r={r}
        stroke={toneFill[tone]}
        strokeWidth={8}
        fill="none"
        strokeDasharray={`${filled} ${length - filled}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${c} ${c})`}
      />
      <text
        x="50%"
        y="54%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="Inter, sans-serif"
        fontSize={size === 64 ? 14 : 17}
        fontWeight={700}
        fill="#1A1D21"
      >
        {value}%
      </text>
    </svg>
  );
}
