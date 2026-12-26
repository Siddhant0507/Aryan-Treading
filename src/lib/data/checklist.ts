/**
 * Stage 1 document checklist (Building permission with its NOCs), as drawn for
 * the Sharma Residence. Groups the design shows collapsed have sample names.
 */

export type DocStatus = "submitted" | "pending" | "missing" | "na";

export type ChecklistDoc = {
  id: string;
  name: string;
  status: DocStatus;
  required: boolean;
  /** APPLY: the application itself. OUTPUT: what the authority issues. */
  kind?: "apply" | "output";
};

export type ChecklistGroup = {
  id: string;
  icon: string;
  title: string;
  /** Accent for the group header. */
  color: string;
  open: boolean;
  docs: ChecklistDoc[];
};

type Row = [name: string, status: DocStatus, required?: boolean, kind?: "apply" | "output"];

function group(
  id: string,
  icon: string,
  title: string,
  color: string,
  open: boolean,
  rows: Row[],
): ChecklistGroup {
  return {
    id,
    icon,
    title,
    color,
    open,
    docs: rows.map(([name, status, required = true, kind], i) => ({
      id: `${id}-${i + 1}`,
      name,
      status,
      required,
      kind,
    })),
  };
}

export const stage1Groups: ChecklistGroup[] = [
  group("bp", "🏛️", "Building plan approval (main)", "#1C2A3A", true, [
    ["Building permission application (online BPA form)", "submitted", true, "apply"],
    ["7/12 extract or property card", "submitted"],
    ["Sale deed / ownership documents", "submitted"],
    ["Location plan and site plan", "submitted"],
    ["Architectural drawings (plans, sections, elevations)", "submitted"],
    ["Area statement and FSI calculation", "submitted"],
    ["Structural stability certificate", "pending"],
    ["Architect appointment letter and CoA licence", "submitted"],
    ["Indemnity bond and undertaking", "missing"],
    ["Soil investigation report", "na", false],
    ["Power of attorney", "na", false],
    ["Building permission / commencement certificate", "pending", true, "output"],
  ]),
  group("dp", "📐", "DP opinion / NA order", "#7A5410", false, [
    ["DP opinion application", "submitted", true, "apply"],
    ["Zone certificate", "submitted"],
    ["NA order / conversion order", "submitted"],
    ["Survey map", "submitted"],
    ["7/12 extract", "submitted"],
    ["Demarcation plan", "submitted"],
    ["Ownership documents copy", "submitted"],
    ["Road width certificate", "submitted"],
    ["DP remarks letter (received)", "submitted", true, "output"],
  ]),
  group("water", "💧", "Water NOC", "#1E6BA8", true, [
    ["Water NOC application form", "submitted", true, "apply"],
    ["Water demand calculation", "submitted"],
    ["Plumbing layout drawing", "submitted"],
    ["Property tax paid receipt", "submitted"],
    ["Copy of BPA submission", "submitted"],
    ["Water meter location report", "na", false],
    ["No-dues certificate, water dept.", "submitted"],
    ["Water NOC / connection letter (received)", "submitted", true, "output"],
  ]),
  group("drainage", "🚰", "Drainage NOC", "#0F766E", true, [
    ["Drainage NOC application form", "submitted", true, "apply"],
    ["Drainage layout and invert levels", "submitted"],
    ["Septic tank / STP design", "missing"],
    ["Licensed plumber certificate", "pending"],
    ["Site inspection report", "pending"],
    ["Drainage NOC letter (received)", "pending", true, "output"],
  ]),
  group("garden", "🌿", "Garden / horticulture NOC", "#2F7D32", false, [
    ["Garden NOC application form", "submitted", true, "apply"],
    ["Tree survey plan", "submitted"],
    ["Landscape plan", "submitted"],
    ["List of existing trees", "submitted"],
    ["Plantation undertaking", "submitted"],
    ["Site photographs", "submitted"],
    ["Fee receipt", "submitted"],
    ["Garden NOC letter (received)", "submitted", true, "output"],
  ]),
  group("tax", "🧾", "Property tax NOC", "#8A4B08", false, [
    ["Property tax NOC application", "submitted", true, "apply"],
    ["Latest tax bill", "submitted"],
    ["Tax paid receipt", "submitted"],
    ["Ownership proof", "submitted"],
    ["No-dues application", "submitted"],
    ["Property card", "submitted"],
    ["Property tax NOC (received)", "submitted", true, "output"],
  ]),
  group("tree", "🌳", "Tree authority NOC", "#3F6212", false, [
    ["Tree authority application", "submitted", true, "apply"],
    ["Tree census plan", "pending"],
    ["Photographs of trees", "pending"],
    ["Compensatory plantation undertaking", "missing"],
    ["Deposit receipt", "pending"],
    ["Tree authority NOC (received)", "pending", true, "output"],
  ]),
  group("power", "⚡", "Electricity / MSEDCL NOC", "#B45309", false, [
    ["MSEDCL NOC application", "pending", true, "apply"],
    ["Load calculation", "pending"],
    ["Electrical layout drawing", "pending"],
    ["Transformer space plan", "pending"],
    ["MSEDCL NOC (received)", "pending", true, "output"],
  ]),
];

/** NOCs hidden because they don't apply to this project. */
export const hiddenNocs = [
  { icon: "🔥", title: "Fire NOC" },
  { icon: "🌱", title: "Environment NOC" },
];

export const moreNocs = ["Airport / AAI height clearance", "Road NOC / right of way", "Lift NOC"];

/** Later stages, listed while locked. */
export const lockedStages = [
  {
    number: 2,
    title: "Plinth checking",
    unlock: "Unlocks when Building permission is approved in the approval track",
    docs: [
      "Set Back Certificate from TP department",
      "Plinth completion intimation",
      "Plinth checking application form",
      "Structural engineer plinth certificate",
      "RCC column layout as built",
      "Road level and plinth level certificate",
      "Site photographs at plinth",
      "Copy of commencement certificate",
      "Supervision certificate",
      "Plinth checking certificate (received)",
    ],
  },
  {
    number: 3,
    title: "Occupancy certificate",
    unlock: "Unlocks when Plinth checking is done",
    docs: [
      "Completion notice and OC application",
      "As-built drawings",
      "Structural stability certificate (final)",
      "Final Fire NOC",
      "Final Water and Drainage NOC",
      "Lift NOC and inspection",
      "Electrical installation inspection",
      "Rain water harvesting certificate",
      "Solar water heater certificate",
      "Occupancy certificate (received)",
    ],
  },
];

export const docStatusLabel: Record<DocStatus, string> = {
  submitted: "Submitted",
  pending: "Pending",
  missing: "Missing",
  na: "N/A",
};

export function countDocs(docs: ChecklistDoc[]) {
  const c = { submitted: 0, pending: 0, missing: 0, na: 0, total: docs.length };
  for (const d of docs) c[d.status] += 1;
  return c;
}
