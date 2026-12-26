"use client";

import { useState } from "react";

import { EmailUpdateDialog, WhatsAppUpdateDialog } from "@/components/clients/client-update-dialogs";
import { MailIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Card } from "@/components/kit/card";
import { Field, FormGrid, Select, Textarea } from "@/components/kit/form";
import { ComingSoon } from "@/components/shared/coming-soon";
import { clients } from "@/lib/data/clients";
import { projectById } from "@/lib/data/projects";
import { templateNocs, templates } from "@/lib/data/templates";
import { cn } from "@/lib/utils";

/** 5.3 Template list, and the chosen template filled in for a project. */
export function TemplateEditor() {
  const [tid, setTid] = useState("noc-filed");
  const [ci, setCi] = useState(0);
  const [noc, setNoc] = useState(templateNocs[0]);
  const t = templates.find((x) => x.id === tid)!;
  const client = clients[ci];
  const project = projectById(client.projectId)!;
  const text = t.body(client, project, noc);
  const [copied, setCopied] = useState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <nav
        aria-label="Templates"
        className="flex flex-col overflow-hidden rounded-xl border border-line bg-white"
      >
        {templates.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-current={x.id === tid ? "true" : undefined}
            onClick={() => setTid(x.id)}
            className={cn(
              "border-b border-line-soft border-l-4 px-4 py-3 text-left last:border-b-0",
              x.id === tid ? "border-l-brand bg-brand-soft" : "border-l-transparent hover:bg-page",
            )}
          >
            <div className="text-sm font-semibold text-ink">{x.title}</div>
            <div className="text-xs text-ink-muted">{x.topic}</div>
          </button>
        ))}
      </nav>

      <Card className="flex flex-col gap-4">
        <h2 className="m-0 text-[21px]">{t.title}</h2>
        <FormGrid>
          <Field id="wt_proj" label="Fill in for project">
            <Select
              id="wt_proj"
              options={clients.map((c) => `${projectById(c.projectId)!.name} · ${c.name}`)}
              value={`${project.name} · ${client.name}`}
              onChange={(e) => setCi(e.target.selectedIndex)}
            />
          </Field>
          {t.usesNoc && (
            <Field id="wt_noc" label="NOC">
              <Select id="wt_noc" options={templateNocs} value={noc} onChange={(e) => setNoc(e.target.value)} />
            </Field>
          )}
        </FormGrid>
        <Field id="wt_msg" label="Message (you can edit before sending)">
          <Textarea key={`${tid}-${ci}-${noc}`} id="wt_msg" rows={14} defaultValue={text} />
        </Field>
        <div className="flex flex-wrap gap-3">
          <WhatsAppUpdateDialog
            project={project}
            trigger={
              <button type="button" className={buttonClass("whatsapp")}>
                <WhatsAppIcon size={16} />
                Open in WhatsApp
              </button>
            }
          />
          <EmailUpdateDialog
            project={project}
            trigger={
              <button type="button" className={buttonClass("outline")}>
                <MailIcon size={16} />
                Send as email
              </button>
            }
          />
          <button
            type="button"
            className={buttonClass("outline")}
            onClick={() => {
              const box = document.getElementById("wt_msg") as HTMLTextAreaElement | null;
              void navigator.clipboard?.writeText(box?.value ?? text).then(() => setCopied(true));
            }}
          >
            {copied ? "Copied" : "Copy text"}
          </button>
          <ComingSoon feature="Saving your own templates">
            <button type="button" className={buttonClass("outline", "md", "sm:ml-auto")}>
              Save as my template
            </button>
          </ComingSoon>
        </div>
      </Card>
    </div>
  );
}
