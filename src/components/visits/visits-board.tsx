"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { EditIcon, PinIcon, TrashIcon } from "@/components/icons";
import { Avatar, IconTile, Pill } from "@/components/kit/badges";
import { iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Dropdown } from "@/components/kit/dropdown";
import { Bar } from "@/components/kit/progress";
import { useCurrentUser } from "@/components/shared/current-user";
import { useWorkspace } from "@/components/shared/workspace";
import { DeleteVisitDialog, VisitDialog } from "@/components/visits/visit-form";
import { initials } from "@/lib/initials";
import type { SavedVisit, VisitOptions } from "@/lib/visit-options";

const outlined = "border border-line bg-white";
const all = "all";

/** Each project or person once, by name. */
const choices = (list: ({ id: string; name: string } | null)[]) =>
  [...new Map(list.flatMap((x) => (x ? [[x.id, x.name] as const] : [])))]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));

/** 10.1 Visit log with project and staff filters. */
export function VisitsBoard({
  visits,
  thisMonth,
  options,
}: {
  visits: SavedVisit[];
  thisMonth: number;
  options: Promise<VisitOptions>;
}) {
  const { admin, paths } = useWorkspace();
  const { id: myId } = useCurrentUser();
  const [proj, setProj] = useState(all);
  const [who, setWho] = useState(all);

  if (visits.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 px-5 py-16 text-center sm:py-16">
        <IconTile className="mb-1 size-12">
          <PinIcon size={24} />
        </IconTile>
        <h2 className="m-0 text-[21px]">No site visits yet</h2>
        <p className="m-0 text-sm text-ink-muted">Use Log site visit to record the first one.</p>
      </Card>
    );
  }

  const shown = visits.filter(
    (v) => (proj === all || v.project.id === proj) && (who === all || v.who?.id === who),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Dropdown
          aria-label="Project"
          className="w-full sm:w-64"
          options={[{ value: all, label: "All projects" }, ...choices(visits.map((v) => v.project))]}
          value={proj}
          onChange={setProj}
        />
        <Dropdown
          aria-label="Visited by"
          className="w-full sm:w-52"
          options={[{ value: all, label: "Everyone" }, ...choices(visits.map((v) => v.who))]}
          value={who}
          onChange={setWho}
        />
        <span className="text-sm text-ink-muted sm:ml-auto">
          This month: <b className="text-ink">{thisMonth}</b> · Total {visits.length}
        </span>
      </div>

      {shown.length === 0 && (
        <Card>
          <p className="m-0 text-sm text-ink-muted">No visits match these filters.</p>
        </Card>
      )}

      {shown.map((v) => (
        <article
          key={v.id}
          className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-white px-5 py-[18px] md:grid-cols-[180px_minmax(0,1fr)] md:gap-5 xl:grid-cols-[180px_minmax(0,1fr)_220px]"
        >
          <div>
            <div className="font-heading text-lg font-bold">{v.date}</div>
            <div className="mt-2 flex items-center gap-2">
              {v.who && <Avatar initials={initials(v.who.name)} tone="info" size={28} />}
              <span className="min-w-0 text-[13px] break-words">{v.who?.name ?? "Account removed"}</span>
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={paths.project(v.project.id)}
                className="font-bold break-words text-ink no-underline hover:text-ink hover:underline"
              >
                {v.project.name}
              </Link>
              <Pill tone="info">{v.stage}</Pill>
            </div>
            <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.55] break-words whitespace-pre-line">
              {v.observations}
            </p>
            {v.issues && (
              <p className="mt-1.5 mb-0 text-[13px] break-words whitespace-pre-line text-danger">
                <b>Issue:</b> {v.issues}
              </p>
            )}
            {v.photos.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {v.photos.map((p, i) =>
                  p.url ? (
                    <a
                      key={p.path}
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="relative h-[90px] w-[120px] overflow-hidden rounded-lg bg-page"
                    >
                      <Image
                        src={p.url}
                        alt={`${v.project.name}, photo ${i + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </a>
                  ) : (
                    <span
                      key={p.path}
                      className="flex h-[90px] w-[120px] items-center justify-center rounded-lg bg-page text-xs text-ink-muted"
                    >
                      Photo missing
                    </span>
                  ),
                )}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 text-[13px] md:col-start-2 xl:col-start-auto">
            {v.complete !== null && (
              <>
                <div>Construction complete</div>
                <div className="flex items-center gap-2">
                  <Bar value={v.complete} tone="info" label="Construction complete" className="flex-1" />
                  <b>{v.complete}%</b>
                </div>
              </>
            )}
            <div>
              Next visit: <b>{v.next ?? "Not set"}</b>
            </div>
            <div className="mt-1 flex gap-1.5">
              {(admin || v.who?.id === myId) && (
                <VisitDialog
                  visit={v}
                  options={options}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Edit visit of ${v.date}`}
                      className={iconButtonClass(outlined)}
                    >
                      <EditIcon size={16} />
                    </button>
                  }
                />
              )}
              {admin && (
                <DeleteVisitDialog
                  visit={v}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Delete visit of ${v.date}`}
                      className={iconButtonClass(`${outlined} text-danger hover:text-danger`)}
                    >
                      <TrashIcon size={16} />
                    </button>
                  }
                />
              )}
            </div>
          </div>
        </article>
      ))}
    </>
  );
}
