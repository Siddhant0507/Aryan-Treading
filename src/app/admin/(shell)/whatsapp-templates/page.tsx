import type { Metadata } from "next";

import { TemplateEditor } from "@/components/clients/template-editor";
import { PlusIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";
import { Breadcrumb, PageHeader, PageMain } from "@/components/kit/page";
import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "WhatsApp templates" };

/** 5.3 WhatsApp templates. */
export default function WhatsAppTemplatesPage() {
  return (
    <PageMain>
      <Breadcrumb items={[{ label: "Clients", href: "/admin/clients" }, { label: "WhatsApp templates" }]} />
      <PageHeader
        eyebrow="Ready messages filled with client and project details"
        title="WhatsApp templates"
        actions={
          <ComingSoon feature="Creating templates">
            <button type="button" className={buttonClass("primary")}>
              <PlusIcon size={16} />
              New template
            </button>
          </ComingSoon>
        }
      />
      <TemplateEditor />
    </PageMain>
  );
}
