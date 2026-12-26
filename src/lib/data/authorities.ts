import type { Tone } from "@/components/kit/tone";

/** The three approving bodies and the guide shown in the Authority guide popup. */

export type AuthorityId = "pcmc" | "pmrda" | "np";

export type Authority = {
  id: AuthorityId;
  label: string;
  fullName: string;
  tone: Tone;
  office: string;
  contact: string;
  jurisdiction: string;
  stages: {
    stage: string;
    forms: string;
    officer: string;
    fees: string;
    timeline: string;
  }[];
  procedure: string[];
};

export const stageNames = [
  "Building permission",
  "Plinth checking",
  "Occupancy certificate",
] as const;

export const stageShort = ["BP", "Plinth", "OC"] as const;

export const authorities: Authority[] = [
  {
    id: "pcmc",
    label: "PCMC",
    fullName: "Pimpri Chinchwad Municipal Corp.",
    tone: "info",
    office:
      "Building Permission Department, PCMC Main Building, Pimpri, Pune 411018",
    contact: "Phone: 020 XXXX XXXX · Portal: pcmcindia.gov.in",
    jurisdiction:
      "Pimpri, Chinchwad, Wakad, Nigdi, Akurdi, Bhosari, Moshi, Charholi, Ravet",
    stages: [
      {
        stage: "1 · Building permission",
        forms: "Online BPA on PCMC portal, NOC forms",
        officer: "Executive Engineer (Building Permission)",
        fees: "Scrutiny + development charges",
        timeline: "45 to 60 days",
      },
      {
        stage: "2 · Plinth checking",
        forms: "Plinth completion notice, Set Back Certificate",
        officer: "Deputy Engineer, TP department",
        fees: "Inspection fee",
        timeline: "15 to 21 days",
      },
      {
        stage: "3 · Occupancy certificate",
        forms: "Completion notice, as-built drawings, final NOCs",
        officer: "Executive Engineer + Fire Officer",
        fees: "OC fee, final dues",
        timeline: "30 to 45 days",
      },
    ],
    procedure: [
      "Get DP opinion / zone certificate from TP department.",
      "Upload BPA file and drawings on the portal and pay scrutiny fee.",
      "Apply for Water, Drainage, Garden, Tax, Tree and Fire NOCs as needed.",
      "Pay development charges and premium FSI challan; collect building permission.",
      "After plinth, apply for plinth checking with the Set Back Certificate.",
      "On completion, submit as-built drawings and final NOCs for OC.",
    ],
  },
  {
    id: "pmrda",
    label: "PMRDA",
    fullName: "Pune Metropolitan Region",
    tone: "purple",
    office: "[PMRDA office address]",
    contact: "Phone: [to be added] · Portal: [to be added]",
    jurisdiction:
      "Hinjewadi, Maan, Mulshi, Chakan, Maval, Haveli and other villages in the region",
    stages: [
      {
        stage: "1 · Building permission",
        forms: "Online BPMS application, NOC forms",
        officer: "Planner, Development Permission Cell",
        fees: "Scrutiny + development charges + premium FSI",
        timeline: "60 to 90 days",
      },
      {
        stage: "2 · Plinth checking",
        forms: "Plinth completion notice, Set Back Certificate",
        officer: "Assistant Planner, TP department",
        fees: "Inspection fee",
        timeline: "21 to 30 days",
      },
      {
        stage: "3 · Occupancy certificate",
        forms: "Completion notice, as-built drawings, final NOCs",
        officer: "Planner + Fire Officer",
        fees: "OC fee, final dues",
        timeline: "30 to 60 days",
      },
    ],
    procedure: [
      "Get zone certificate and DP remarks from the planning cell.",
      "File the BPMS application with drawings and pay scrutiny fee.",
      "Apply for the NOCs the site needs (Fire, Tree, Highway, Irrigation).",
      "Pay development charges and premium FSI; collect building permission.",
      "After plinth, apply for plinth checking with the Set Back Certificate.",
      "On completion, submit as-built drawings and final NOCs for OC.",
    ],
  },
  {
    id: "np",
    label: "Nagar Parishad",
    fullName: "Nagar Parishad / Panchayat",
    tone: "teal",
    office: "[Town Planning section of the council]",
    contact: "Phone: [to be added]",
    jurisdiction:
      "Saswad, Talegaon Dabhade, Lonavala, Baramati, Jejuri and other councils",
    stages: [
      {
        stage: "1 · Building permission",
        forms: "Application with drawings, DP opinion, NOC forms",
        officer: "Chief Officer / Town Planner",
        fees: "Scrutiny + development charges",
        timeline: "45 to 75 days",
      },
      {
        stage: "2 · Plinth checking",
        forms: "Plinth completion notice",
        officer: "Town Planner",
        fees: "Inspection fee",
        timeline: "15 to 30 days",
      },
      {
        stage: "3 · Occupancy certificate",
        forms: "Completion notice, as-built drawings, final NOCs",
        officer: "Chief Officer + Fire Officer",
        fees: "OC fee, final dues",
        timeline: "30 to 45 days",
      },
    ],
    procedure: [
      "Get DP opinion from the Town Planning section of the council.",
      "Submit the application with drawings and pay scrutiny fee.",
      "Collect the NOCs the council asks for (Water, Drainage, Fire, Tree).",
      "Pay development charges; collect building permission.",
      "After plinth, give the plinth completion notice for inspection.",
      "On completion, submit as-built drawings and final NOCs for OC.",
    ],
  },
];

export function authorityById(id: AuthorityId): Authority {
  return authorities.find((a) => a.id === id)!;
}
