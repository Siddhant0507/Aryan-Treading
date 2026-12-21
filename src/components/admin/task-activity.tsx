"use client";

import { useState } from "react";

import { Avatar } from "@/components/admin/ui";
import { Input } from "@/components/ui/input";
import { people, type PersonId } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

type ActivityItem = {
  who: PersonId;
  when: string;
  text: string;
  photos?: number;
};
type LogItem = {
  who: PersonId;
  date: string;
  note: string;
  hours: string;
  photos?: number;
};

function PhotoSlots({ count }: { count: number }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex h-20 w-[120px] items-center justify-center rounded-md bg-track text-[11.5px] text-ink-muted"
        >
          Weld photo
        </div>
      ))}
    </div>
  );
}

/** Activity / Work logs tabs on task detail. Tabs switch on the page; posting comments comes later. */
export function TaskActivity({
  activity,
  logs,
  bare = false,
}: {
  activity: ActivityItem[];
  logs: LogItem[];
  /** Leave out the card frame (inside the task popup). */
  bare?: boolean;
}) {
  const [tab, setTab] = useState<"activity" | "logs">("activity");

  const tabClass = (on: boolean) =>
    cn(
      "-mb-px h-11 border-b-[3px] px-0 text-sm",
      on
        ? "border-brand font-semibold text-ink"
        : "border-transparent font-medium text-ink-muted hover:text-ink",
    );

  return (
    <section
      className={cn(
        "flex flex-col gap-[18px]",
        !bare && "rounded-xl border border-line bg-white p-5 sm:p-7",
      )}
    >
      <div
        role="tablist"
        aria-label="Task history"
        className="flex gap-6 border-b border-line"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "activity"}
          className={tabClass(tab === "activity")}
          onClick={() => setTab("activity")}
        >
          Activity
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "logs"}
          className={tabClass(tab === "logs")}
          onClick={() => setTab("logs")}
        >
          Work logs ({logs.length})
        </button>
      </div>

      {tab === "activity" ? (
        <>
          <div className="flex gap-3">
            <Avatar person="NA" size={34} />
            <label htmlFor="comment" className="sr-only">
              Add a comment
            </label>
            <Input
              id="comment"
              placeholder="Add a comment or mention @someone"
              className="h-11 flex-1 rounded-lg border-line-strong bg-white px-3 text-sm md:text-sm"
            />
          </div>
          {activity.length === 0 && (
            <p className="m-0 text-sm text-ink-muted">No activity yet.</p>
          )}
          {activity.map((a, i) => (
            <div key={i} className="flex gap-3">
              <Avatar person={a.who} size={34} />
              <div className="flex-1">
                <div className="text-sm">
                  <b>{people[a.who].name}</b>{" "}
                  <span className="text-xs text-ink-muted">{a.when}</span>
                </div>
                <div className="mt-0.5 text-sm leading-normal text-ink-body">
                  {a.text}
                </div>
                {a.photos ? <PhotoSlots count={a.photos} /> : null}
              </div>
            </div>
          ))}
        </>
      ) : (
        <>
          {logs.length === 0 && (
            <p className="m-0 text-sm text-ink-muted">
              No work logged on this task yet.
            </p>
          )}
          {logs.map((l, i) => (
            <div key={i} className="flex gap-3">
              <Avatar person={l.who} size={34} />
              <div className="flex-1">
                <div className="text-sm">
                  <b>{people[l.who].name}</b> · {l.hours}{" "}
                  <span className="text-xs text-ink-muted">{l.date}</span>
                </div>
                <div className="mt-0.5 text-sm leading-normal text-ink-body">
                  {l.note}
                </div>
                {l.photos ? <PhotoSlots count={l.photos} /> : null}
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
