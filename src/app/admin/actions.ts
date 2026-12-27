"use server";

import { refresh } from "next/cache";

import { newPasswordError, type ActionResult } from "@/lib/auth-rules";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const notAdmin = { error: "Only the admin can do this. Sign in again." };

/** Asks Supabase for the current user, so a stale token can't pass. */
async function callerIsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.app_metadata.role === "admin";
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

/** Creates a staff login and its profile. */
export async function addStaff(form: FormData): Promise<ActionResult> {
  if (!(await callerIsAdmin())) return notAdmin;

  const full_name = text(form, "full_name");
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!full_name) return { error: "Enter the staff member's name." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };
  const problem = newPasswordError(password, String(form.get("password_again") ?? ""));
  if (problem) return { error: problem };

  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role: "staff" },
  });
  if (error) {
    if (error.code === "email_exists") return { error: "This email already has a login." };
    if (error.code === "weak_password") return { error: "Choose a stronger password." };
    console.error("addStaff: createUser failed", error.code, error.message);
    return { error: "Could not create the login. Please try again." };
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: data.user.id,
    full_name,
    email,
    phone: text(form, "phone") || null,
    designation: text(form, "designation") || null,
    role: "staff",
  });
  if (profileError) {
    console.error("addStaff: profile insert failed", profileError.code, profileError.message);
    // Don't leave a login without a profile behind.
    const { error: undoError } = await supabase.auth.admin.deleteUser(data.user.id);
    if (undoError) console.error("addStaff: could not undo createUser", undoError.message);
    return { error: "Could not save the staff member. Please try again." };
  }

  refresh();
  return { success: `${full_name} can now sign in with ${email} and the password you set.` };
}

/** Sets a new password for a staff member. Never touches the admin's account. */
export async function setStaffPassword(form: FormData): Promise<ActionResult> {
  if (!(await callerIsAdmin())) return notAdmin;

  const password = String(form.get("password") ?? "");
  const problem = newPasswordError(password, String(form.get("password_again") ?? ""));
  if (problem) return { error: problem };

  const supabase = createAdminClient();
  const { data: member } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", text(form, "staff_id"))
    .eq("role", "staff")
    .maybeSingle();
  if (!member) return { error: "Staff member not found." };

  const { error } = await supabase.auth.admin.updateUserById(member.id, { password });
  if (error) {
    if (error.code === "weak_password") return { error: "Choose a stronger password." };
    console.error("setStaffPassword failed", error.code, error.message);
    return { error: "Could not set the password. Please try again." };
  }
  return { success: `New password set for ${member.full_name}. Share it with them.` };
}
