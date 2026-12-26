"use client";

import { TrashIcon } from "@/components/icons";
import { inputClass } from "@/components/kit/form";
import { FormDialog } from "@/components/shared/form-dialog";
import { useWorkspace } from "@/components/shared/workspace";
import {
  docStatusLabel,
  type ChecklistDoc,
  type DocStatus,
} from "@/lib/data/checklist";
import { cn } from "@/lib/utils";

const order: DocStatus[] = ["pending", "submitted", "missing", "na"];

const statusLook: Record<DocStatus, { mark: string; cls: string; text: string }> = {
  submitted: { mark: "✓", cls: "border-success text-success", text: "text-success" },
  pending: { mark: "…", cls: "border-warn text-warn", text: "text-warn" },
  missing: { mark: "✕", cls: "border-danger text-danger", text: "text-danger" },
  na: { mark: "–", cls: "border-ink-faint text-ink-faint", text: "text-ink-faint" },
};

/** One document: number, status box (click to move to the next status), name, status menu, remove. */
export function DocRow({
  doc,
  index,
  groupTitle,
  projectName,
  onStatus,
}: {
  doc: ChecklistDoc;
  index: number;
  groupTitle: string;
  projectName: string;
  onStatus: (status: DocStatus) => void;
}) {
  const { admin } = useWorkspace();
  const look = statusLook[doc.status];
  const next = order[(order.indexOf(doc.status) + 1) % order.length];
  return (
    <div
      className={cn(
        "grid grid-cols-[22px_28px_minmax(0,1fr)_36px] items-center gap-x-2.5 gap-y-1.5 border-b border-line-soft px-2.5 py-[7px] last:border-b-0 sm:grid-cols-[28px_32px_minmax(0,1fr)_82px_128px_36px]",
        doc.kind === "apply" && "bg-[#FBF3E2]",
        doc.kind === "output" && "bg-[#EEF4FB]",
      )}
    >
      <span className="text-xs text-ink-faint">{index}</span>
      <button
        type="button"
        aria-label={`${doc.name}: ${docStatusLabel[doc.status]}. Mark as ${docStatusLabel[next]}`}
        onClick={() => onStatus(next)}
        className={cn(
          "flex size-[26px] items-center justify-center rounded-md border-[1.5px] bg-white text-[13px] font-bold",
          look.cls,
        )}
      >
        {look.mark}
      </button>
      <span className={cn("text-[13.5px]", doc.kind === "apply" ? "font-semibold" : "font-normal")}>
        {doc.kind && (
          <span
            className={cn(
              "mr-2 rounded px-1.5 py-0.5 text-[10.5px] font-bold text-white",
              doc.kind === "apply" ? "bg-brand" : "bg-info",
            )}
          >
            {doc.kind === "apply" ? "APPLY" : "OUTPUT"}
          </span>
        )}
        {doc.name}
      </span>
      <span
        className={cn(
          "col-start-3 row-start-2 text-[11.5px] font-semibold sm:col-start-auto sm:row-start-auto",
          doc.required ? "text-danger" : "text-ink-faint",
        )}
      >
        {doc.required ? "Required" : "Optional"}
      </span>
      <select
        aria-label={`Status of ${doc.name}`}
        value={doc.status}
        onChange={(e) => onStatus(e.target.value as DocStatus)}
        className={cn(
          inputClass,
          "col-start-3 row-start-3 h-[34px] text-[13px] font-medium sm:col-start-auto sm:row-start-auto",
          look.text,
        )}
      >
        {order.map((s) => (
          <option key={s} value={s}>
            {docStatusLabel[s]}
          </option>
        ))}
      </select>
      {admin && (
      <FormDialog
        trigger={
          <button
            type="button"
            aria-label={`Remove ${doc.name}`}
            className="col-start-4 row-start-1 flex size-8 items-center justify-center rounded-lg text-ink-faint hover:bg-page hover:text-danger sm:col-start-auto sm:row-start-auto"
          >
            <TrashIcon size={16} />
          </button>
        }
        title="Remove this document?"
        width={480}
        confirmLabel="Remove document"
        confirmFeature="Removing documents"
        confirmVariant="danger"
      >
        <p className="m-0 text-sm leading-[1.55] text-ink-body">
          &quot;{doc.name}&quot; will be removed from the {groupTitle} list for{" "}
          {projectName} only. Progress will be counted without it. You can bring
          it back with Restore deleted.
        </p>
      </FormDialog>
      )}
    </div>
  );
}
