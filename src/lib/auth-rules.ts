/** What the account server actions return to their popup. */
export type ActionResult = { error: string } | { success: string };

export const passwordHint = "8 to 72 characters.";

/** Error text for a new password typed twice, or null when it is fine. */
export function newPasswordError(password: string, again: string): string | null {
  if (password.length < 8) return "The password must be at least 8 characters.";
  // Supabase stores bcrypt hashes, which only take 72 bytes.
  if (new TextEncoder().encode(password).length > 72) return "The password is too long.";
  if (password !== again) return "The two passwords don't match.";
  return null;
}
