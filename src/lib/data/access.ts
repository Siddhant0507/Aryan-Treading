import type { StaffId } from "@/lib/data/staff";

/** 8.1 Screen access for each staff member. */

export const accessModules = [
  "Approval tracking",
  "Client notifications",
  "Timeline warnings",
  "Document checklist",
] as const;
export type AccessModule = (typeof accessModules)[number];

export const accessActions = ["View", "Add", "Edit", "Delete"] as const;
export type AccessAction = (typeof accessActions)[number];

/** Allowed actions per module, as a 4-letter mask: V A E D ("VAE-"). */
export type AccessSet = Record<AccessModule, AccessAction[]>;

function set(...masks: string[]): AccessSet {
  return Object.fromEntries(
    accessModules.map((m, i) => [m, accessActions.filter((_, j) => masks[i][j] !== "-")]),
  ) as AccessSet;
}

export const presets: Record<string, AccessSet> = {
  "View only": set("V---", "V---", "V---", "V---"),
  "Full access": set("VAED", "VAED", "VAED", "VAED"),
  "No delete": set("VAE-", "VAE-", "VAE-", "VAE-"),
  "No access": set("----", "----", "----", "----"),
};

export const staffAccess: Record<StaffId, AccessSet> = {
  rk: set("V---", "----", "V---", "VAE-"),
  ap: set("VAE-", "VAE-", "V---", "VAE-"),
  pj: set("V---", "----", "V---", "VAE-"),
  sd: set("VAE-", "VAE-", "VAE-", "VAE-"),
  rs: set("V---", "----", "V---", "VA--"),
};

/** What every staff login can do today, until per-person access is saved in the database. */
export const currentStaffAccess: [string, AccessAction[]][] = [
  ...accessModules.map((m): [string, AccessAction[]] => [m, presets["No delete"][m]]),
  ["Site visits", ["View", "Add", "Edit"]],
];

/** Site visits access, shown on the staff profile (Access control covers it under "the same rules"). */
export const visitAccess: Record<StaffId, AccessAction[]> = {
  rk: ["View"],
  ap: ["View", "Add", "Edit"],
  pj: ["View"],
  sd: ["View", "Add", "Edit"],
  rs: ["View", "Add", "Edit"],
};
