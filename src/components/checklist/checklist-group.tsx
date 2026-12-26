"use client";

import { useState } from "react";

import { DocRow } from "@/components/checklist/doc-row";
import { EyeOffIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import {
  countDocs,
  type ChecklistDoc,
  type ChecklistGroup,
  type DocStatus,
} from "@/lib/data/checklist";
import { cn } from "@/lib/utils";

/** A NOC or document set: coloured header with progress, then its documents when open. */
export function ChecklistGroupCard({
  group,
  docs,
  visible,
  projectName,
  onStatus,
  onAllDone,
  onHide,
}: {
  group: ChecklistGroup;
  /** The documents to show (after the status filter). */
  docs: ChecklistDoc[];
  visible: boolean;
  projectName: string;
  onStatus: (docId: string, status: DocStatus) => void;
  onAllDone: () => void;
  onHide: () => void;
}) {
  const [open, setOpen] = useState(group.open);
  const c = countDocs(group.docs);
  const pct = Math.round((c.submitted / c.total) * 100);
  const bodyId = `group-${group.id}`;

  if (!visible) return null;

  return (
    <div id={`section-${group.id}`} className="scroll-mt-24 overflow-hidden rounded-[10px] border border-line">
      <div
        className="flex flex-wrap items-center gap-3 border-l-4 px-3.5 py-2.5"
        style={{ borderLeftColor: group.color, background: `${group.color}14` }}
      >
        <span aria-hidden="true">{group.icon}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="text-[14.5px] font-bold text-ink">{group.title}</div>
          <div className="mt-1 flex items-center gap-2.5">
            <span className="text-[12.5px] text-ink-muted">
              {c.submitted} of {c.total} submitted
            </span>
            <div className="h-[5px] w-[140px] max-w-[30vw] rounded-full bg-track">
              <div
                className="h-[5px] rounded-full"
                style={{ width: `${pct}%`, background: group.color }}
              />
            </div>
          </div>
        </button>
        <button type="button" onClick={onAllDone} className={buttonClass("outline", "sm")}>
          All done
        </button>
        <button
          type="button"
          aria-label={`Hide ${group.title}`}
          onClick={onHide}
          className="flex size-9 items-center justify-center rounded-lg text-ink-faint hover:bg-white/60"
        >
          <EyeOffIcon size={16} />
        </button>
        <button
          type="button"
          aria-label={open ? `Collapse ${group.title}` : `Expand ${group.title}`}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
          className="flex size-9 items-center justify-center rounded-lg text-ink-faint hover:bg-white/60"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className={cn("transition-transform", open && "rotate-180")}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
      {open && (
        <div id={bodyId}>
          {docs.length === 0 ? (
            <p className="m-0 px-4 py-3 text-[13px] text-ink-muted">
              No documents with this status.
            </p>
          ) : (
            docs.map((d) => (
              <DocRow
                key={d.id}
                doc={d}
                index={group.docs.indexOf(d) + 1}
                groupTitle={group.title}
                projectName={projectName}
                onStatus={(s) => onStatus(d.id, s)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
