"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

/** `tab` is the Admin / Staff tab the error belongs to. */
export type SignInState = { error: string; email: string; tab: "admin" | "staff" } | null;

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const tab = form.get("tab") === "staff" ? "staff" : "admin";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      email,
      tab,
      error:
        error.code === "invalid_credentials"
          ? "Wrong email or password."
          : error.code === "user_banned"
            ? "This account has been removed. Ask the admin."
            : "Could not sign in right now. Please try again in a moment.",
    };
  }

  const role = data.user.app_metadata.role;
  if (role !== "admin" && role !== "staff") {
    await supabase.auth.signOut({ scope: "local" });
    return { email, tab, error: "This account has no access yet. Ask the admin." };
  }
  if (role !== tab) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      email,
      tab,
      error:
        tab === "admin"
          ? "This is not an admin account. Please choose Staff above and sign in there."
          : "This is an admin account. Please choose Admin above and sign in there.",
    };
  }
  redirect(role === "admin" ? "/admin" : "/app");
}

/** Signs out this device only. */
export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
  redirect("/login");
}
