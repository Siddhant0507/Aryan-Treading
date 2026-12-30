"use server";

import { refresh } from "next/cache";

import type { ActionResult } from "@/lib/auth-rules";
import { needsDatabaseUpdate } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";

const signedOut = { error: "Your session has ended. Sign in again." };
const gone = { error: "This client no longer exists. Refresh the page." };
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The signed-in person's client, or null. Row Level Security checks the role again. */
async function session() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const role = data.user?.app_metadata.role;
  if (!data.user || (role !== "admin" && role !== "staff")) return null;
  return { supabase, userId: data.user.id, admin: role === "admin" };
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function failed(action: string, error: { code: string; message: string }, message: string) {
  console.error(`${action} failed`, error.code, error.message);
  return {
    error: needsDatabaseUpdate(error)
      ? "The database needs an update first: run supabase/clients.sql in Supabase."
      : message,
  };
}

/** Checks the fields that adding and editing a client share, and turns them into a row. */
function readClient(form: FormData) {
  const name = field(form, "name");
  // The field starts with "+91 ", which alone means no number was given.
  const phone = field(form, "phone") === "+91" ? "" : field(form, "phone");
  const email = field(form, "email");
  const address = field(form, "address");
  const notes = field(form, "notes");

  if (!name) return { error: "Enter the client's name." };
  if ([name, email, address].some((v) => v.length > 200)) {
    return { error: "Keep each field under 200 characters." };
  }
  if (phone && !/^\+?[\d\s-]{10,20}$/.test(phone)) {
    return { error: "Enter a valid WhatsApp number, or leave it empty." };
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return { error: "Enter a valid email, or leave it empty." };
  }
  if (notes.length > 2000) return { error: "Keep the notes under 2,000 characters." };
  return {
    row: {
      name,
      phone: phone || null,
      email: email || null,
      address: address || null,
      notes: notes || null,
    },
  };
}

/** Adds a client. */
export async function addClient(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const client = readClient(form);
  if ("error" in client) return { error: client.error! };

  const { error } = await me.supabase
    .from("clients")
    .insert({ ...client.row, created_by: me.userId });
  if (error) return failed("addClient", error, "Could not add the client. Please try again.");

  refresh();
  return { success: `${client.row.name} has been added to your clients.` };
}

/** Saves the Edit client form. The database updates the client's projects too. */
export async function updateClient(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  const id = field(form, "client_id");
  if (!uuid.test(id)) return gone;
  const client = readClient(form);
  if ("error" in client) return { error: client.error! };

  const { data, error } = await me.supabase
    .from("clients")
    .update(client.row)
    .eq("id", id)
    .select("id");
  if (error) return failed("updateClient", error, "Could not save the changes. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: `The changes to ${client.row.name} have been saved.` };
}

/** Deletes a client who has no projects. Admin only. */
export async function deleteClient(form: FormData): Promise<ActionResult> {
  const me = await session();
  if (!me) return signedOut;
  if (!me.admin) return { error: "Only the admin can delete clients." };
  const id = field(form, "client_id");
  if (!uuid.test(id)) return gone;

  const { data, error } = await me.supabase.from("clients").delete().eq("id", id).select("id");
  // 23503 and 23001: a project still belongs to this client.
  if (error?.code === "23503" || error?.code === "23001") {
    return { error: "This client still has a project. Delete the project first." };
  }
  if (error) return failed("deleteClient", error, "Could not delete the client. Please try again.");
  if (data.length === 0) return gone;

  refresh();
  return { success: "The client has been deleted." };
}
