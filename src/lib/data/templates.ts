import type { ClientEntry } from "@/lib/data/clients";
import { firm } from "@/lib/data/staff";
import type { Project } from "@/lib/data/projects";

/** 5.3 WhatsApp message templates. `body` fills in client, project and an optional NOC. */
export type Template = {
  id: string;
  title: string;
  topic: string;
  /** Shows the NOC picker. */
  usesNoc?: boolean;
  body: (c: ClientEntry, p: Project, noc: string) => string;
};

const sign = `Regards,\nSneha Deshmukh\n${firm.fullName}\n+91 98220 41567`;
const hi = (c: ClientEntry, p: Project) =>
  `Dear ${c.name},\n\nUpdate on ${p.name} from ${firm.fullName}:\n\n`;

export const templates: Template[] = [
  {
    id: "bpa-submitted",
    title: "BPA submitted",
    topic: "Building permission",
    body: (c, p) =>
      `${hi(c, p)}We have submitted the building permission application on the portal. Scrutiny usually takes 3 to 4 weeks. We will share any queries from the office with you.\n\n${sign}`,
  },
  {
    id: "bpa-approved",
    title: "BPA approved",
    topic: "Building permission",
    body: (c, p) =>
      `${hi(c, p)}Good news: building permission for your project has been approved. The commencement certificate is attached. Work can start on site.\n\n${sign}`,
  },
  {
    id: "noc-filed",
    title: "NOC application filed",
    topic: "NOCs",
    usesNoc: true,
    body: (c, p, noc) =>
      `${hi(c, p)}We have filed the ${noc} application with ${p.authority === "pcmc" ? "PCMC" : p.authority === "pmrda" ? "PMRDA" : "the Nagar Parishad"} on 15 Dec 2026. It is now under scrutiny.\n\nBuilding permission progress: ${p.progress}%\nWater NOC: received ✓\nNext step: development charges challan\n\nWe will update you as soon as the NOC is issued.\n\n${sign}`,
  },
  {
    id: "plinth",
    title: "Plinth checking",
    topic: "Plinth",
    body: (c, p) =>
      `${hi(c, p)}Plinth work is complete. We have applied for plinth checking and the Set Back Certificate. An officer will visit the site; we will confirm the date with you.\n\n${sign}`,
  },
  {
    id: "oc",
    title: "OC application",
    topic: "Occupancy certificate",
    body: (c, p) =>
      `${hi(c, p)}We have applied for the occupancy certificate. Please keep the site accessible for the final inspection.\n\n${sign}`,
  },
  {
    id: "fee",
    title: "Fee reminder",
    topic: "Fees",
    body: (c, p) =>
      `${hi(c, p)}A fee is due for the next approval step. Please arrange the payment so we can submit the challan on time. Details are in the attached report.\n\n${sign}`,
  },
  {
    id: "visit",
    title: "Site visit update",
    topic: "Site visits",
    body: (c, p) =>
      `${hi(c, p)}Our team visited the site today. Observations and photos are in the attached report.\n\n${sign}`,
  },
  {
    id: "docs",
    title: "Document collection request",
    topic: "Documents",
    body: (c, p) =>
      `${hi(c, p)}We need a few documents from you to continue the approval. Please share them at the earliest:\n\n• Indemnity bond and undertaking\n• Septic tank / STP design\n\n${sign}`,
  },
];

export const templateNocs = ["Drainage NOC", "Water NOC", "Fire NOC", "Garden NOC", "Tree authority NOC"];
