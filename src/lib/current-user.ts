import "server-only";

import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  /** Designation, or "Admin" / "Staff" when none is saved. */
  role: string;
  designation: string;
  email: string;
  phone: string;
  isAdmin: boolean;
};

/** The signed-in person, for display. Access is checked in proxy.ts and in each server action. */
export async function getCurrentUser(): Promise<CurrentUser> {
  // Supabase reads the clock, so keep this out of prerendered shells.
  await connection();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const claims = auth?.claims;
  const isAdmin = claims?.app_metadata?.role === "admin";
  const email = claims?.email ?? "";

  let profile: { full_name: string; phone: string | null; designation: string | null } | null = null;
  if (claims) {
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, phone, designation")
      .eq("id", claims.sub)
      .maybeSingle();
    if (error) console.error("getCurrentUser: could not read profile", error.code, error.message);
    profile = data;
  }

  // Without a profile, the email still says who is signed in.
  const name = profile?.full_name.trim() || email;
  const words = name.split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? [...words[0]][0] + [...words[words.length - 1]][0] : [...name].slice(0, 2).join("");
  return {
    id: claims?.sub ?? "",
    name,
    firstName: words[0] ?? "",
    initials: letters.toUpperCase(),
    role: profile?.designation || (isAdmin ? "Admin" : "Staff"),
    designation: profile?.designation ?? "",
    email,
    phone: profile?.phone ?? "",
    isAdmin,
  };
}
