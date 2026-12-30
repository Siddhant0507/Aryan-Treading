import "server-only";

import { addDays, format, parseISO } from "date-fns";
import { connection } from "next/server";

import { urgentDays } from "@/lib/data/warnings";
import { createClient } from "@/lib/supabase/server";
import { indiaDay } from "@/lib/today";
import type { Workspace } from "@/lib/workspace";

/**
 * Overdue and urgent tasks, for the number in the menu: everyone's for the
 * admin, their own for staff. 0 when they can't be counted.
 */
export async function getWarningCount(ws: Workspace): Promise<number> {
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return 0;
  const lastDay = format(addDays(parseISO(indiaDay(new Date())), urgentDays), "yyyy-MM-dd");
  let query = supabase
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .neq("status", "done")
    .lte("deadline", lastDay);
  if (ws === "staff") query = query.eq("assigned_to", auth.claims.sub);
  const { count, error } = await query;
  if (error) console.error("getWarningCount failed", error.code, error.message);
  return count ?? 0;
}
