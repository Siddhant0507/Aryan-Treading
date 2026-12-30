import "server-only";

import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

/** A staff account the admin created. */
export type SavedStaff = {
  id: string;
  name: string;
  designation: string | null;
  phone: string | null;
  email: string;
  /** False once removed: they can't sign in, but their name stays on old work. */
  active: boolean;
};

/** Every staff account by name, or null when they can't be loaded. For the admin's pages. */
export async function getStaffMembers(): Promise<SavedStaff[] | null> {
  await connection();
  const supabase = await createClient();
  // Row Level Security returns every profile only to the admin.
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, designation, phone, email, is_active")
    .eq("role", "staff")
    .order("full_name");
  if (error) {
    console.error("getStaffMembers failed", error.code, error.message);
    return null;
  }
  return data.map((s) => ({
    id: s.id,
    name: s.full_name,
    designation: s.designation,
    phone: s.phone,
    email: s.email,
    active: s.is_active !== false,
  }));
}
