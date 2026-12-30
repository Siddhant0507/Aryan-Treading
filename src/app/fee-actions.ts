"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/auth-rules";
import { feeTypes, otherFee } from "@/lib/data/fees";
import { needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { indiaDay } from "@/lib/today";

const notAdmin = { error: "Only the admin can change fees. Sign in again." };
const gone = { error: "This fee no longer exists. Refresh the page." };
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The signed-in admin's client, or null. Row Level Security checks the role again. */
async function adminSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (data.user?.app_metadata.role !== "admin") return null;
  return { supabase, userId: data.user.id };
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

function failed(action: string, error: { code: string; message: string }, message: string) {
  console.error(`${action} failed`, error.code, error.message);
  if (error.code === "23503") return { error: "That project no longer exists. Refresh the page." };
  return {
    error: needsDatabaseUpdate(error)
      ? "The database needs an update first: run supabase/fees.sql in Supabase."
      : message,
  };
}

/** Checks the Add fee and Edit fee form, and turns it into a row. */
function readFee(form: FormData) {
  const project_id = field(form, "project_id");
  const type = field(form, "type");
  const name = type === otherFee ? field(form, "other_name") : type;
  const amount = field(form, "amount").replace(/[₹,\s]/g, "");
  const due_on = field(form, "due_on");
  const paid_on = field(form, "paid_on");
  const receipt = field(form, "receipt");
  const note = field(form, "note");

  if (!uuid.test(project_id)) return { error: "Choose a project." };
  if (!feeTypes.includes(type)) return { error: "Choose a fee type." };
  if (!name) return { error: "Enter the name of the fee." };
  if (name.length > 200 || receipt.length > 200) {
    return { error: "Keep each field under 200 characters." };
  }
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    return { error: "Enter the amount in rupees, e.g. 1,85,000." };
  }
  if (!isDay(due_on)) return { error: "Choose the due date." };
  if (paid_on && !isDay(paid_on)) return { error: "Choose a valid paid date." };
  if (paid_on > indiaDay(new Date())) return { error: "The paid date can't be in the future." };
  if (note.length > 2000) return { error: "Keep the note under 2,000 characters." };
  return {
    row: {
      project_id,
      name,
      amount: Number(amount),
      due_on,
      paid_on: paid_on || null,
      receipt: receipt || null,
      note: note || null,
    },
  };
}

export async function createFee(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const fee = readFee(form);
  if ("error" in fee) return { error: fee.error! };

  const { error } = await session.supabase
    .from("fees")
    .insert({ ...fee.row, created_by: session.userId });
  if (error) return failed("createFee", error, "Could not add the fee. Please try again.");

  refresh();
  return { success: `${fee.row.name} has been added.` };
}

export async function updateFee(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const id = field(form, "fee_id");
  if (!uuid.test(id)) return gone;
  const fee = readFee(form);
  if ("error" in fee) return { error: fee.error! };

  const { data, error } = await session.supabase
    .from("fees")
    .update(fee.row)
    .eq("id", id)
    .select("id");
  if (error) return failed("updateFee", error, "Could not save the fee. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: `The changes to ${fee.row.name} have been saved.` };
}

export async function deleteFee(form: FormData): Promise<ActionResult> {
  const session = await adminSession();
  if (!session) return notAdmin;
  const id = field(form, "fee_id");
  if (!uuid.test(id)) return gone;

  const { data, error } = await session.supabase.from("fees").delete().eq("id", id).select("id");
  if (error) return failed("deleteFee", error, "Could not delete the fee. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: "The fee has been deleted." };
}
