"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { useState, type ReactNode } from "react";

import { AuthorityGuideDialog } from "@/components/approvals/info-dialogs";
import {
  DeleteProjectDialog,
  EditProjectDialog,
  UpdateProjectStageDialog,
} from "@/components/approvals/project-dialogs";
import {
  BuildingIcon,
  CheckIcon,
  EditIcon,
  ImageIcon,
  InfoIcon,
  MoreIcon,
  PrintIcon,
  TrashIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { iconButtonClass } from "@/components/kit/buttons";
import { useComingSoon } from "@/components/shared/coming-soon";
import { useWorkspace } from "@/components/shared/workspace";
import type { SavedProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

type Popup = "authority" | "stage" | "edit" | "delete";

const itemClass =
  "flex min-h-[42px] cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium text-ink no-underline outline-none hover:text-ink data-[highlighted]:bg-page";

function Item({
  icon,
  danger,
  onSelect,
  children,
}: {
  icon: ReactNode;
  danger?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Item
      onSelect={onSelect}
      className={cn(itemClass, danger && "text-danger data-[highlighted]:bg-danger-soft")}
    >
      {icon}
      {children}
    </DropdownMenu.Item>
  );
}

/** 3.2 and 3.7 The ⋮ menu of a project, in the list or on its page. Staff get no changes. */
export function ProjectMenu({ project: p, place }: { project: SavedProject; place: "list" | "page" }) {
  const { paths, admin } = useWorkspace();
  const comingSoon = useComingSoon();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [popup, setPopup] = useState<Popup | null>(null);
  // Mounted only while open, so each popup starts fresh.
  const popupProps = { open: true, onOpenChange: (next: boolean) => !next && setPopup(null) };

  return (
    <>
      {open && <div aria-hidden="true" className="fixed inset-0 z-40 bg-[rgba(20,26,34,0.18)]" />}
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        <DropdownMenu.Trigger
          aria-label={`More actions for ${p.name}`}
          className={iconButtonClass(place === "page" ? "size-11 border-line-strong" : undefined)}
        >
          <MoreIcon size={16} className="rotate-90" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={6}
            collisionPadding={12}
            aria-label="Project actions"
            className="z-50 flex w-60 flex-col gap-0.5 rounded-xl border border-line bg-white p-1.5 text-ink shadow-[0_16px_40px_rgba(20,26,34,0.28)]"
          >
            {place === "list" ? (
              <DropdownMenu.Item asChild className={itemClass}>
                <Link href={paths.project(p.id)}>
                  <BuildingIcon size={17} />
                  Open project
                </Link>
              </DropdownMenu.Item>
            ) : (
              <>
                {admin && (
                  <Item icon={<CheckIcon size={17} />} onSelect={() => setPopup("stage")}>
                    Update stage
                  </Item>
                )}
                <Item icon={<ImageIcon size={17} />} onSelect={() => comingSoon("Project images")}>
                  Images
                </Item>
              </>
            )}
            <Item
              icon={<WhatsAppIcon size={17} />}
              onSelect={() => comingSoon("Sending WhatsApp updates")}
            >
              Send WhatsApp update
            </Item>
            {place === "list" && (
              <>
                <Item icon={<PrintIcon size={17} />} onSelect={() => comingSoon("Printing reports")}>
                  Print report
                </Item>
                <Item icon={<InfoIcon size={17} />} onSelect={() => setPopup("authority")}>
                  Authority info
                </Item>
              </>
            )}
            {admin && (
              <>
                <DropdownMenu.Separator className="my-1 h-px bg-line-soft" />
                <Item icon={<EditIcon size={17} />} onSelect={() => setPopup("edit")}>
                  Edit project
                </Item>
                <Item danger icon={<TrashIcon size={17} />} onSelect={() => setPopup("delete")}>
                  Delete project
                </Item>
              </>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {popup === "authority" && <AuthorityGuideDialog initial={p.authority} {...popupProps} />}
      {popup === "stage" && <UpdateProjectStageDialog project={p} {...popupProps} />}
      {popup === "edit" && <EditProjectDialog project={p} {...popupProps} />}
      {popup === "delete" && (
        <DeleteProjectDialog
          project={p}
          {...popupProps}
          onEdit={() => setPopup("edit")}
          onDeleted={() => {
            setPopup(null);
            if (place === "page") router.replace(paths.projects);
            else router.refresh();
          }}
        />
      )}
    </>
  );
}
