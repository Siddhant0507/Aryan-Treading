import { authorityById } from "@/lib/data/authorities";
import type { Project } from "@/lib/data/projects";
import { admin, firm, staffById } from "@/lib/data/staff";

/** Client update texts, filled from the project (the Sharma Residence text is the design's). */

export function whatsappUpdate(p: Project): string {
  const lead = staffById(p.lead).name;
  const authority = authorityById(p.authority).label;
  if (p.id === "sharma-residence") {
    return `Dear ${p.client},

Update on ${p.name} from ${firm.fullName}:

We have filed the Drainage NOC application with PCMC on 15 Dec 2026. It is now under scrutiny.

Building permission progress: 58%
Water NOC: received ✓
Next step: development charges challan

We will update you as soon as the NOC is issued.

Regards,
${lead}
${firm.fullName}
${admin.phone}`;
  }
  return `Dear ${p.client},

Update on ${p.name} from ${firm.fullName}:

${p.status}.

Progress with ${authority}: ${p.progress}%

Regards,
${lead}
${firm.fullName}
${admin.phone}`;
}

export function emailUpdate(p: Project) {
  const authority = authorityById(p.authority).label;
  if (p.id === "sharma-residence") {
    return {
      subject: "Sharma Residence: Drainage NOC filed, 58% done",
      intro:
        "Dear Mr. Sharma, we filed the Drainage NOC application with PCMC on 15 Dec. It is under scrutiny.",
      stage: "Stage 1 · Building permission",
      points: [
        "Water NOC received",
        "Garden and Property tax NOC received",
        "Next: development charges challan, about ₹1,85,000",
      ],
    };
  }
  return {
    subject: `${p.short}: ${p.progress}% done`,
    intro: `Dear ${p.client}, here is where ${p.name} stands with ${authority}: ${p.status}.`,
    stage: "Overall progress",
    points: [`Documents: ${p.docs.done} of ${p.docs.total} submitted`],
  };
}
