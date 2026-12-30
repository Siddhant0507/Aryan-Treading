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

const noMember = { error: "This staff member no longer exists. Refresh the page." };

/** One staff account, or null. Never returns the admin's. */
async function findStaff(supabase: ReturnType<typeof createAdminClient>, id: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("id", id)
    .eq("role", "staff")
    .maybeSingle();
  if (error) console.error("findStaff failed", error.code, error.message);
  return data;
}

/** Saves the Edit staff form. A new email also becomes the one they sign in with. */
export async function updateStaff(form: FormData): Promise<ActionResult> {
  if (!(await callerIsAdmin())) return notAdmin;

  const full_name = text(form, "full_name");
  const email = text(form, "email").toLowerCase();
  const designation = text(form, "designation");
  const phone = text(form, "phone");
  if (!full_name) return { error: "Enter the staff member's name." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };
  if ([full_name, email, designation, phone].some((v) => v.length > 200)) {
    return { error: "Keep each field under 200 characters." };
  }

  const supabase = createAdminClient();
  const member = await findStaff(supabase, text(form, "staff_id"));
  if (!member) return noMember;

  const newEmail = email !== member.email.toLowerCase();
  if (newEmail) {
    const { error } = await supabase.auth.admin.updateUserById(member.id, {
      email,
      email_confirm: true,
    });
    if (error) {
      if (error.code === "email_exists") return { error: "This email already has a login." };
      console.error("updateStaff: email change failed", error.code, error.message);
      return { error: "Could not change the email. Please try again." };
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name, email, phone: phone || null, designation: designation || null })
    .eq("id", member.id);
  if (error) {
    console.error("updateStaff: profile update failed", error.code, error.message);
    if (newEmail) {
      // Keep the sign-in email the same as the one shown.
      const { error: undoError } = await supabase.auth.admin.updateUserById(member.id, {
        email: member.email,
        email_confirm: true,
      });
      if (undoError) console.error("updateStaff: could not undo the email", undoError.message);
    }
    return { error: "Could not save the changes. Please try again." };
  }

  refresh();
  return {
    success: newEmail
      ? `The changes have been saved. ${full_name} now signs in with ${email}.`
      : `The changes to ${full_name} have been saved.`,
  };
}

/**
 * Blocks or allows a staff member's sign-in. The account is kept, so their name
 * stays on tasks, comments and projects and they can be restored.
 */
async function setStaffActive(id: string, active: boolean): Promise<ActionResult> {
  if (!(await callerIsAdmin())) return notAdmin;
  const supabase = createAdminClient();
  const member = await findStaff(supabase, id);
  if (!member) return noMember;

  // Supabase has no permanent ban, so this is 100 years.
  const ban = (on: boolean) =>
    supabase.auth.admin.updateUserById(member.id, { ban_duration: on ? "876000h" : "none" });
  const failed = { error: `Could not ${active ? "restore" : "remove"} ${member.full_name}. Please try again.` };

  const { error } = await ban(!active);
  if (error) {
    console.error("setStaffActive: sign-in change failed", error.code, error.message);
    return failed;
  }
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ is_active: active })
    .eq("id", member.id);
  if (profileError) {
    console.error("setStaffActive: profile update failed", profileError.code, profileError.message);
    const { error: undoError } = await ban(active);
    if (undoError) console.error("setStaffActive: could not undo", undoError.message);
    return failed;
  }

  refresh();
  return {
    success: active
      ? `${member.full_name} can sign in again with their old password.`
      : `${member.full_name} has been removed and can no longer sign in.`,
  };
}

export async function removeStaff(form: FormData): Promise<ActionResult> {
  return setStaffActive(text(form, "staff_id"), false);
}

export async function restoreStaff(form: FormData): Promise<ActionResult> {
  return setStaffActive(text(form, "staff_id"), true);
}
