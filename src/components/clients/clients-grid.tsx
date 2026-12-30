"use client";

import Link from "next/link";
import { useState } from "react";

import { AuthorityTag } from "@/components/approvals/stage-pills";
import { ClientDialog, DeleteClientDialog } from "@/components/clients/saved-client-dialogs";
import { ChatIcon, EditIcon, MailIcon, TrashIcon, WhatsAppIcon } from "@/components/icons";
import { IconTile } from "@/components/kit/badges";
import { buttonClass, chipClass, iconButtonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Input } from "@/components/kit/form";
import { useWorkspace } from "@/components/shared/workspace";
import type { SavedClient } from "@/lib/clients";
import { authorities, type AuthorityId } from "@/lib/data/authorities";

/** Chat link for a saved number; one without a country code is taken as Indian. */
function whatsappLink(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}

const inAuthority = (c: SavedClient, id: AuthorityId) => c.projects.some((p) => p.authority === id);

/** 5.1 Client cards with an authority filter and search. */
export function ClientsGrid({ clients }: { clients: SavedClient[] }) {
  const { paths, admin } = useWorkspace();
  const [authority, setAuthority] = useState<AuthorityId | null>(null);
  const [query, setQuery] = useState("");

  if (clients.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 px-5 py-16 text-center sm:py-16">
        <IconTile className="mb-1 size-12">
          <ChatIcon size={24} />
        </IconTile>
        <h2 className="m-0 text-[21px]">No clients yet</h2>
        <p className="m-0 text-sm text-ink-muted">
          Clients show here once you add them or create a project for them.
        </p>
      </Card>
    );
  }

  const q = query.trim().toLowerCase();
  const shown = clients.filter(
    (c) =>
      (!authority || inAuthority(c, authority)) &&
      (!q ||
        [c.name, c.phone, c.email, c.address, ...c.projects.map((p) => p.name)].some((t) =>
          t?.toLowerCase().includes(q),
        )),
  );

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <div role="group" aria-label="Filter clients" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!authority}
            onClick={() => setAuthority(null)}
            className={chipClass(!authority)}
          >
            All {clients.length}
          </button>
          {authorities.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={authority === a.id}
              onClick={() => setAuthority(authority === a.id ? null : a.id)}
              className={chipClass(authority === a.id)}
            >
              {a.label} {clients.filter((c) => inAuthority(c, a.id)).length}
            </button>
          ))}
        </div>
        <Input
          type="search"
          aria-label="Search clients"
          placeholder="Search client, phone or project"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full sm:w-[300px]"
        />
      </div>
      {shown.length === 0 && (
        <p className="m-0 py-10 text-center text-sm text-ink-muted">No clients match these filters.</p>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => (
          <article
            key={c.id}
            className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-white p-[18px]"
          >
            <div className="text-base font-bold break-words">{c.name}</div>
            <div className="text-[13px] leading-[1.7] break-words text-ink-muted">
              <div>{c.phone ?? "No phone added"}</div>
              <div>{c.email ?? "No email added"}</div>
              {c.address && <div>{c.address}</div>}
            </div>
            {c.notes && (
              <p className="m-0 text-[13px] break-words whitespace-pre-line text-ink-body">{c.notes}</p>
            )}
            <div className="flex flex-col gap-2 border-t border-line-soft pt-2.5">
              {c.projects.length === 0 && (
                <span className="text-[13px] text-ink-muted">No project yet</span>
              )}
              {c.projects.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={paths.project(p.id)}
                      className="text-[13.5px] break-words text-ink-body"
                    >
                      {p.name}
                    </Link>
                    <div className="text-[12.5px] text-ink-muted">
                      {p.approved} of {p.stages} stages approved
                    </div>
                  </div>
                  <AuthorityTag id={p.authority} />
                </div>
              ))}
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              {c.phone && (
                <a
                  href={whatsappLink(c.phone)}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonClass("whatsapp", "sm")}
                >
                  <WhatsAppIcon size={15} />
                  WhatsApp
                </a>
              )}
              {c.email && (
                <a href={`mailto:${c.email}`} className={buttonClass("outline", "sm")}>
                  <MailIcon size={15} />
                  Email
                </a>
              )}
              <span className="ml-auto flex gap-1">
                <ClientDialog
                  client={c}
                  trigger={
                    <button type="button" aria-label={`Edit ${c.name}`} className={iconButtonClass()}>
                      <EditIcon size={16} />
                    </button>
                  }
                />
                {admin && (
                  <DeleteClientDialog
                    client={c}
                    trigger={
                      <button
                        type="button"
                        aria-label={`Delete ${c.name}`}
                        className={iconButtonClass("hover:text-danger")}
                      >
                        <TrashIcon size={16} />
                      </button>
                    }
                  />
                )}
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
