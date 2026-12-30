import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/** The private bucket. No one has direct access, so it is only used after checking who is signed in. */
const bucket = () => createAdminClient().storage.from("visit-photos");

/** Links that show the photos for an hour, by path. */
export async function photoLinks(paths: string[]): Promise<Map<string, string>> {
  if (paths.length === 0) return new Map();
  const { data, error } = await bucket().createSignedUrls(paths, 3600);
  if (error) {
    console.error("photoLinks failed", error.message);
    return new Map();
  }
  return new Map(data.flatMap((p) => (p.path && p.signedUrl ? [[p.path, p.signedUrl]] : [])));
}

/** A link the browser can upload one photo to. */
export async function photoUploadLink(path: string): Promise<string | null> {
  const { data, error } = await bucket().createSignedUploadUrl(path);
  if (error) {
    console.error("photoUploadLink failed", error.message);
    return null;
  }
  return data.signedUrl;
}

/** Deletes photos no visit uses any more. A failure only leaves a file behind, so it is just logged. */
export async function removePhotos(paths: string[]) {
  if (paths.length === 0) return;
  const { error } = await bucket().remove(paths);
  if (error) console.error("removePhotos failed", error.message);
}
