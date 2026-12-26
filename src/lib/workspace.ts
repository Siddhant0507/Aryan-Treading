/**
 * Admin and staff share most screens. A workspace says where its pages live
 * and what it may do; staff can view, add and edit but never delete, and have
 * no Fees, Feasibility, Staff, Templates or Access control screens.
 */

export type Workspace = "admin" | "staff";

export function workspacePaths(ws: Workspace) {
  const b = ws === "admin" ? "/admin" : "/app";
  return {
    home: b,
    approvals: `${b}/approvals`,
    project: (id: string) => `${b}/approvals/${id}`,
    report: (id: string) => `${b}/approvals/${id}/report`,
    checklist: (id?: string) => (id ? `${b}/checklist?project=${id}` : `${b}/checklist`),
    clients: `${b}/clients`,
    warnings: `${b}/warnings`,
    visits: `${b}/site-visits`,
    /** Admin-only screens: null for staff. */
    fees: ws === "admin" ? "/admin/fees" : null,
    templates: ws === "admin" ? "/admin/whatsapp-templates" : null,
  };
}

export type WorkspacePaths = ReturnType<typeof workspacePaths>;

/** Delete buttons, Restore deleted, reminders and allotting work are admin only. */
export const isAdmin = (ws: Workspace) => ws === "admin";
