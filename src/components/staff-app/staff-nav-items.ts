import {
  BoardIcon,
  BuildingIcon,
  ChatIcon,
  ChecklistIcon,
  ListIcon,
  PinIcon,
  WarningIcon,
} from "@/components/icons";
import type { NavItem } from "@/components/admin/nav-items";
import { me } from "@/lib/data/my-work";
import { needsAttention } from "@/lib/data/warnings";

/** Staff sections, in the desktop sidebar's order. */
export const staffNav: NavItem[] = [
  { href: "/app", label: "My work", short: "My work", icon: ListIcon, exact: true, also: ["/app/work"] },
  { href: "/app/task-board", label: "Task board", short: "Board", icon: BoardIcon },
  { href: "/app/projects", label: "Projects", short: "Projects", icon: BuildingIcon },
  { href: "/app/checklist", label: "Document checklist", short: "Checklist", icon: ChecklistIcon },
  { href: "/app/clients", label: "Clients", short: "Clients", icon: ChatIcon },
  {
    href: "/app/warnings",
    label: "Timeline warnings",
    short: "Warnings",
    icon: WarningIcon,
    badge: needsAttention.filter((w) => w.who === me.staffId).length,
  },
  { href: "/app/site-visits", label: "Site visits", short: "Visits", icon: PinIcon, also: ["/app/log-visit"] },
];
