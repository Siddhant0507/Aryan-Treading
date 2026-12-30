import "server-only";

import { format, parseISO } from "date-fns";
import { connection } from "next/server";

import type { AuthorityId } from "@/lib/data/authorities";
import type { FeeStatus } from "@/lib/data/fees";
import { getSavedProjects, needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { indiaDay } from "@/lib/today";

/** A fee stored in Supabase. */
export type SavedFee = {
  id: string;
  project: { id: string; name: string; authority: AuthorityId };
  name: string;
  /** Rupees. */
  amount: number;
  /** "05 Jan 2027" */
  due: string;
  paidOn: string | null;
  receipt: string | null;
  note: string | null;
  /** Paid once it has a paid date, Overdue after its due date, else Pending. */
  status: FeeStatus;
};

export type FeeProject = { id: string; name: string };

type Row = {
  id: string;
  project: SavedFee["project"];
  name: string;
  amount: number;
  due_on: string;
  paid_on: string | null;
  receipt: string | null;
  note: string | null;
};

const day = (iso: string) => format(parseISO(iso), "dd MMM yyyy");

/** Every fee, earliest due first, or a message when they can't be loaded. */
export async function getFees(): Promise<SavedFee[] | { error: string }> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fees")
    .select("id, name, amount, due_on, paid_on, receipt, note, project:projects(id, name, authority)")
    .order("due_on")
    .order("created_at")
    .overrideTypes<Row[], { merge: false }>();
  if (error) {
    console.error("getFees failed", error.code, error.message);
    return {
      error: needsDatabaseUpdate(error)
        ? "The database isn't set up for fees yet: run supabase/fees.sql in Supabase, then refresh."
        : "Could not load fees. Refresh the page to try again.",
    };
  }
  const today = indiaDay(new Date());
  return data.map((f) => ({
    id: f.id,
    project: f.project,
    name: f.name,
    amount: Number(f.amount),
    due: day(f.due_on),
    paidOn: f.paid_on && day(f.paid_on),
    receipt: f.receipt,
    note: f.note,
    status: f.paid_on ? "Paid" : f.due_on < today ? "Overdue" : "Pending",
  }));
}

/** Projects a fee can belong to, or null when they can't be loaded. */
export async function getFeeProjects(): Promise<FeeProject[] | null> {
  const projects = await getSavedProjects();
  return "error" in projects ? null : projects.map(({ id, name }) => ({ id, name }));
}
