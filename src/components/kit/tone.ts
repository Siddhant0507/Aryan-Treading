/** Colour pairs (text on tint) used by tags, pills, avatars and stage chips. */
export type Tone =
  | "info"
  | "success"
  | "warn"
  | "danger"
  | "purple"
  | "teal"
  | "idle"
  | "locked"
  | "gold"
  | "navy";

export const toneClass: Record<Tone, string> = {
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  purple: "bg-purple-soft text-purple",
  teal: "bg-teal-soft text-teal",
  idle: "bg-idle text-ink-faint",
  locked: "bg-locked text-locked-ink",
  gold: "bg-brand-soft text-brand",
  navy: "bg-navy text-white",
};

/** Text colour alone, for figures and dates. */
export const toneText: Record<Tone, string> = {
  info: "text-info",
  success: "text-success",
  warn: "text-warn",
  danger: "text-danger",
  purple: "text-purple",
  teal: "text-teal",
  idle: "text-ink-faint",
  locked: "text-locked-ink",
  gold: "text-brand",
  navy: "text-navy",
};

/** Solid fill, for bars and rings. */
export const toneFill: Record<Tone, string> = {
  info: "#1E4E79",
  success: "#1E6B30",
  warn: "#8A4B08",
  danger: "#B42318",
  purple: "#5B3A8C",
  teal: "#1E6B5A",
  idle: "#6B7079",
  locked: "#4B5059",
  gold: "#9A6B12",
  navy: "#1C2A3A",
};
