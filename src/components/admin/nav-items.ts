import {
  BoardIcon,
  BuildingIcon,
  CalculatorIcon,
  ChatIcon,
  ChecklistIcon,
  DashboardIcon,
  LockIcon,
  PinIcon,
  RupeeIcon,
  TeamIcon,
  WarningIcon,
  WhatsAppIcon,
  type IconComponent,
} from "@/components/icons";
import { needsAttention } from "@/lib/data/warnings";

export type NavItem = {
  href: string;
  label: string;
  /** Label under the icon in the phone tab bar. */
  short: string;
  icon: IconComponent;
  badge?: number;
  /** Light up only on this exact path (plus `also`), not on sub-paths. */
  exact?: boolean;
  /** Other paths that light up this item. */
  also?: string[];
};

/** Admin sections, in the sidebar's order. */
export const adminNav: NavItem[] = [
  { href: "/admin", label: "Dashboard", short: "Home", icon: DashboardIcon, exact: true },
  { href: "/admin/task-board", label: "Task board", short: "Board", icon: BoardIcon },
  { href: "/admin/projects", label: "Projects", short: "Projects", icon: BuildingIcon },
  { href: "/admin/clients", label: "Clients", short: "Clients", icon: ChatIcon },
  { href: "/admin/staff", label: "Staff and work", short: "Staff", icon: TeamIcon },
  { href: "/admin/fees", label: "Fees", short: "Fees", icon: RupeeIcon },
  { href: "/admin/checklist", label: "Document checklist", short: "Checklist", icon: ChecklistIcon },
  {
    href: "/admin/warnings",
    label: "Timeline warnings",
    short: "Warnings",
    icon: WarningIcon,
    badge: needsAttention.length,
  },
  { href: "/admin/site-visits", label: "Site visits", short: "Visits", icon: PinIcon },
  { href: "/admin/feasibility", label: "Feasibility", short: "Feasibility", icon: CalculatorIcon },
  {
    href: "/admin/whatsapp-templates",
    label: "WhatsApp templates",
    short: "Templates",
    icon: WhatsAppIcon,
  },
  { href: "/admin/access", label: "Access control", short: "Access", icon: LockIcon },
];

/** Shown as tabs on phones; the rest sit under More. */
export const adminTabHrefs = ["/admin", "/admin/projects", "/admin/checklist", "/admin/staff"];

export function isNavActive(item: NavItem, pathname: string) {
  const under = (h: string) => pathname === h || pathname.startsWith(`${h}/`);
  if (item.exact) return pathname === item.href || (item.also ?? []).some(under);
  return [item.href, ...(item.also ?? [])].some(under);
}
