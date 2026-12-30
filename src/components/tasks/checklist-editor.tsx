"use client";

import { CloseIcon } from "@/components/icons";
import { inputClass } from "@/components/kit/form";
import { maxChecklistItems, type ChecklistItem } from "@/lib/data/tasks";
import { cn } from "@/lib/utils";

/** Checklist rows to tick, rename, add and remove. Rows left without a name aren't saved. */
export function ChecklistEditor({
  items,
  onChange,
}: {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}) {
  const set = (i: number, change: Partial<ChecklistItem>) =>
    onChange(items.map((item, j) => (j === i ? { ...item, ...change } : item)));
  const add = () => items.length < maxChecklistItems && onChange([...items, { name: "", done: false }]);
  return (
    <div className="flex flex-col items-start gap-1.5">
      {items.map((item, i) => (
        <div key={i} className="flex w-full items-center gap-2.5">
          <input
            type="checkbox"
            aria-label={`${item.name || `Item ${i + 1}`} done`}
            checked={item.done}
            onChange={(e) => set(i, { done: e.target.checked })}
            className="size-[18px] flex-none accent-navy"
          />
          <input
            type="text"
            aria-label={`Checklist item ${i + 1}`}
            placeholder="Item name"
            maxLength={200}
            // A row just added is empty: start typing straight away.
            autoFocus={!item.name}
            value={item.name}
            onChange={(e) => set(i, { name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              // Add the next row instead of sending the form.
              e.preventDefault();
              if (item.name.trim() && i === items.length - 1) add();
            }}
            className={cn(inputClass, "h-10", item.done && "text-ink-muted line-through")}
          />
          <button
            type="button"
            aria-label={`Remove ${item.name || `item ${i + 1}`}`}
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="flex size-9 flex-none items-center justify-center rounded-lg text-ink-muted outline-none hover:bg-page hover:text-danger focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      ))}
      {items.length < maxChecklistItems && (
        <button
          type="button"
          onClick={add}
          className="py-1 text-[13px] font-semibold text-brand-hover hover:underline"
        >
          + Add item
        </button>
      )}
    </div>
  );
}
