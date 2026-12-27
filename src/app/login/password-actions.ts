"use server";

import { createClient as createPlainClient } from "@supabase/supabase-js";

import { newPasswordError, type ActionResult } from "@/lib/auth-rules";
import { createClient } from "@/lib/supabase/server";

/** Changes the signed-in user's own password (admin or staff). */
export async function changePassword(form: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { error: "Your session has ended. Sign in again." };

  const password = String(form.get("password") ?? "");
  const problem = newPasswordError(password, String(form.get("password_again") ?? ""));
  if (problem) return { error: problem };

  // Check the current password with a throwaway client, leaving this session alone.
  const checker = createPlainClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const current = String(form.get("current_password") ?? "");
  const { error: wrong } = await checker.auth.signInWithPassword({
    email: data.user.email,
    password: current,
  });
  if (wrong) {
    return {
      error:
        wrong.code === "invalid_credentials"
          ? "The current password is wrong."
          : "Could not check your password. Please try again in a moment.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password, current_password: current });
  if (error) {
    if (error.code === "same_password") return { error: "Choose a password you haven't used here." };
    if (error.code === "weak_password") return { error: "Choose a stronger password." };
    console.error("changePassword failed", error.code, error.message);
    return { error: "Could not change the password. Please try again." };
  }

  // Anyone signed in elsewhere with the old password is signed out.
  const { error: othersError } = await supabase.auth.signOut({ scope: "others" });
  if (othersError) {
    console.error("changePassword: signing out other devices failed", othersError.message);
    return { success: "Password changed, but other devices could not be signed out." };
  }
  return { success: "Password changed. Other devices have been signed out." };
}
