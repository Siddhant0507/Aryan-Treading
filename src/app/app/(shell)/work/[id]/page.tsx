import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Pill } from "@/components/kit/badges";
import { StaffBody, StaffTopBar } from "@/components/staff-app/staff-shell";
import { WorkProgress } from "@/components/staff-app/work-progress";
import { myWork, myWorkById } from "@/lib/data/my-work";
import { admin } from "@/lib/data/staff";
import { priorityTone } from "@/lib/data/work";

export function generateStaticParams() {
  return myWork.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/app/work/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: myWorkById(id)?.title ?? "Work detail" };
}

/** 12.2 One piece of work: instructions, its documents and progress. */
async function WorkDetailPageContent({ params }: PageProps<"/app/work/[id]">) {
  const { id } = await params;
  const w = myWorkById(id);
  if (!w) notFound();
  return (
    <>
      <StaffTopBar title="Work detail" backHref="/app" desktopTitle />
      <StaffBody>
        <section className="rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={priorityTone[w.priority]}>{w.priority}</Pill>
            <Pill tone={w.status === "Done" ? "success" : w.late ? "warn" : "idle"}>{w.when}</Pill>
          </div>
          <h2 className="mt-2 mb-1 text-[22px]">{w.title}</h2>
          <div className="text-[13.5px] text-ink-muted">
            {w.project} · {w.office}
          </div>
          {w.note && (
            <p className="mt-2.5 mb-0 rounded-lg bg-panel p-2.5 text-sm leading-[1.55]">
              <b>From {admin.name}:</b> {w.note}
            </p>
          )}
        </section>
        <WorkProgress work={w} />
      </StaffBody>
    </>
  );
}

/** Params are read inside Suspense so the route shell can render at once. */
export default function WorkDetailPage(props: PageProps<"/app/work/[id]">) {
  return (
    <Suspense fallback={null}>
      <WorkDetailPageContent {...props} />
    </Suspense>
  );
}
