import { StagePills } from "@/components/approvals/stage-pills";
import { Pill } from "@/components/kit/badges";
import { SitePicture } from "@/components/kit/illustrations";
import {
  Letterhead,
  ReportFooter,
  ReportFrame,
  ReportSection,
  ReportTable,
} from "@/components/reports/report-kit";
import { authorityById, stageNames } from "@/lib/data/authorities";
import { feeStatusTone, feesFor } from "@/lib/data/fees";
import type { Project } from "@/lib/data/projects";
import { staffById } from "@/lib/data/staff";
import { visits } from "@/lib/data/visits";
import { workspacePaths, type Workspace } from "@/lib/workspace";

const statusPill = {
  Approved: "success",
  "In progress": "info",
  Pending: "locked",
  Locked: "locked",
  Received: "success",
  "In scrutiny": "info",
} as const;

type Status = keyof typeof statusPill;

function S({ s }: { s: Status }) {
  return <Pill tone={statusPill[s]}>{s}</Pill>;
}

/** Track rows: the drawn ones for the Sharma Residence, a summary for the others. */
function trackRows(p: Project) {
  if (p.id === "sharma-residence") {
    return [
      ["1 · Building permission", "DP opinion and zone certificate", <S key="s" s="Approved" />, "12 Nov"],
      ["", "BPA submitted on PCMC portal", <S key="s" s="Approved" />, "20 Nov"],
      ["", "NOCs (Water, Drainage, Garden, Tax, Tree)", <S key="s" s="In progress" />, "Drainage in scrutiny"],
      ["", "Building permission issued", <S key="s" s="Pending" />, "Expected 20 Jan"],
      ["2 · Plinth checking", "Set Back Certificate, plinth check", <S key="s" s="Locked" />, "—"],
      ["3 · Occupancy certificate", "Final NOCs, OC", <S key="s" s="Locked" />, "—"],
    ];
  }
  const status = { done: "Approved", active: "In progress", hold: "Pending", idle: "Locked" } as const;
  return p.stages.map((st, i) => [
    `${i + 1} · ${stageNames[i]}`,
    st === "active" || st === "hold" ? p.status : stageNames[i],
    <S key="s" s={status[st]} />,
    "—",
  ]);
}

const sharmaNocs = [
  ["Water NOC", "7 of 8", <S key="s" s="Received" />],
  ["Drainage NOC", "1 of 6", <S key="s" s="In scrutiny" />],
  ["Garden NOC", "8 of 8", <S key="s" s="Received" />],
  ["Property tax NOC", "7 of 7", <S key="s" s="Received" />],
  ["Tree authority NOC", "1 of 6", <S key="s" s="Pending" />],
];

/** 3.7 Printable client report. */
export function ProjectReportScreen({ project: p, ws }: { project: Project; ws: Workspace }) {
  const lead = staffById(p.lead);
  const fees = feesFor(p.id);
  const visit = visits.find((v) => v.projectId === p.id);
  const stage = p.stages.findIndex((s) => s !== "done") + 1 || 3;

  return (
    <ReportFrame backHref={workspacePaths(ws).project(p.id)} backLabel="Back to project">
      <Letterhead title="Project status report" />

      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="m-0 text-[28px]">{p.name}</h1>
          <div className="mt-1 text-[13px] text-ink-muted">
            Client: {p.client} · {p.location.replace(" · ", ", ")} ·{" "}
            {authorityById(p.authority).label}, {p.ward} · {p.use.split(" · Plot")[0]}
          </div>
        </div>
        <div>
          <Pill tone="info">
            Stage {stage} of 3 · {p.progress}%
          </Pill>
        </div>
      </div>
      <StagePills stages={p.stages} />

      <ReportSection title="Approval track">
        <ReportTable head={["Stage", "Step", "Status", "Date"]} rows={trackRows(p)} />
      </ReportSection>

      {p.id === "sharma-residence" && (
        <ReportSection title="NOC progress">
          <ReportTable head={["NOC", "Documents", "Status"]} rows={sharmaNocs} />
        </ReportSection>
      )}

      <ReportSection title="Site location and DP plan">
        <div className="grid grid-cols-2 gap-3.5">
          <figure className="m-0">
            <SitePicture kind="map" />
            <figcaption className="mt-1 text-[11.5px] text-ink-muted">
              Google Map · site location
            </figcaption>
          </figure>
          <figure className="m-0">
            <SitePicture kind="dp" />
            <figcaption className="mt-1 text-[11.5px] text-ink-muted">DP plan extract</figcaption>
          </figure>
        </div>
      </ReportSection>

      {fees.length > 0 && (
        <ReportSection title="Fees">
          <ReportTable
            head={["Fee", "Amount", "Status", "Receipt / challan"]}
            rows={fees.map((f) => [
              f.name,
              f.amount,
              <Pill key="s" tone={feeStatusTone[f.status]}>
                {f.status}
              </Pill>,
              f.receipt ?? `Due ${f.due}`,
            ])}
          />
        </ReportSection>
      )}

      {visit && (
        <ReportSection title="Recent site visits">
          <p className="m-0 text-[12.5px] leading-relaxed">
            {visit.short} · {staffById(visit.who).name} · {visit.observations}
          </p>
        </ReportSection>
      )}

      <ReportFooter left={`Prepared by ${lead.name}, ${lead.role}`} />
    </ReportFrame>
  );
}
