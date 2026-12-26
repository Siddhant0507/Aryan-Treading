"use client";

import { useState } from "react";

import { KeyIcon } from "@/components/icons";
import { Avatar } from "@/components/kit/badges";
import { buttonClass, chipClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { inputClass } from "@/components/kit/form";
import { ComingSoon } from "@/components/shared/coming-soon";
import {
  accessActions,
  accessModules,
  presets,
  staffAccess,
  type AccessAction,
  type AccessModule,
} from "@/lib/data/access";
import type { StaffMember } from "@/lib/data/staff";
import { cn } from "@/lib/utils";

/** One staff member's password reset, presets and per-screen permissions. */
export function AccessCard({ member: m }: { member: StaffMember }) {
  const [access, setAccess] = useState(staffAccess[m.id]);

  const toggle = (mod: AccessModule, act: AccessAction, on: boolean) =>
    setAccess((a) => {
      let next = on ? [...a[mod], act] : a[mod].filter((x) => x !== act);
      // Every other action needs View; removing View removes them all.
      if (act === "View" && !on) next = [];
      if (act !== "View" && on && !next.includes("View")) next.push("View");
      return { ...a, [mod]: accessActions.filter((x) => next.includes(x)) };
    });

  return (
    <Card className="flex flex-col gap-3.5 px-5 py-[18px]">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar initials={m.initials} tone={m.tone} size={40} />
        <div className="min-w-0 flex-1">
          <b>{m.name}</b>
          <div className="text-[12.5px] text-ink-muted">{m.role}</div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="password"
            aria-label={`New password for ${m.name}`}
            placeholder="New password"
            className={cn(inputClass, "h-9 w-[170px]")}
          />
          <ComingSoon feature="Setting staff passwords">
            <button type="button" className={buttonClass("outline", "sm")}>
              <KeyIcon size={16} />
              Set
            </button>
          </ComingSoon>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] text-ink-muted">Quick preset:</span>
        {Object.entries(presets).map(([name, p]) => {
          const on = accessModules.every((mod) => p[mod].join() === access[mod].join());
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              onClick={() => setAccess(p)}
              className={chipClass(on)}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {accessModules.map((mod) => {
          const hidden = access[mod].length === 0;
          return (
            <fieldset
              key={mod}
              className={cn(
                "m-0 rounded-lg border border-line-soft px-3 py-2.5",
                hidden && "bg-panel text-ink-faint",
              )}
            >
              <legend className="sr-only">
                {mod} for {m.name}
              </legend>
              <div aria-hidden="true" className="mb-1.5 text-[13px] font-semibold">
                {mod}
                {hidden && " · hidden"}
              </div>
              {accessActions.map((act) => (
                <label key={act} className="mr-2.5 inline-flex items-center gap-1 text-[12.5px]">
                  <input
                    type="checkbox"
                    checked={access[mod].includes(act)}
                    onChange={(e) => toggle(mod, act, e.target.checked)}
                    className="size-4 accent-navy"
                  />
                  {act}
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>
    </Card>
  );
}
