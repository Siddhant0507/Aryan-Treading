"use client";

import Image from "next/image";
import { useState } from "react";

import { startPhotoUpload } from "@/app/visit-actions";
import { CloseIcon, ImageIcon } from "@/components/icons";
import { maxVisitPhotos, type VisitPhoto } from "@/lib/visit-options";

/** A smaller JPEG of the photo: quick to send from a site, and without its location data. */
async function shrink(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  // JPEG has no transparency; show it as white.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/jpeg", 0.8),
  );
}

async function upload(file: File): Promise<VisitPhoto | { error: string }> {
  let small: Blob;
  try {
    small = await shrink(file);
  } catch {
    return { error: `${file.name} could not be opened. Use a JPG or PNG photo.` };
  }
  const failed = { error: `${file.name} could not be uploaded. Check the connection and try again.` };
  try {
    const place = await startPhotoUpload();
    if ("error" in place) return place;
    const response = await fetch(place.url, {
      method: "PUT",
      headers: { "content-type": "image/jpeg" },
      body: small,
    });
    return response.ok ? { path: place.path, url: URL.createObjectURL(small) } : failed;
  } catch {
    return failed;
  }
}

/** Progress photos. They upload as soon as they are picked; the form sends their names. */
export function PhotoField({ saved = [] }: { saved?: VisitPhoto[] }) {
  const [photos, setPhotos] = useState(saved);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const room = maxVisitPhotos - photos.length - busy;

  const add = async (files: File[]) => {
    const picked = files.slice(0, room);
    setError(files.length > room ? `Only ${maxVisitPhotos} photos can be added to a visit.` : null);
    setBusy((n) => n + picked.length);
    // One at a time: large photos together can run a phone out of memory.
    for (const file of picked) {
      const result = await upload(file);
      if ("error" in result) setError(result.error);
      else setPhotos((ps) => [...ps, result]);
      setBusy((n) => n - 1);
    }
  };

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <div className="text-[13px] font-semibold text-ink-body">Progress photos</div>
      <input type="hidden" name="photos" value={JSON.stringify(photos.map((p) => p.path))} />
      <input type="hidden" name="photos_busy" value={busy > 0 ? "1" : ""} />
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((p, i) => (
            <div key={p.path} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-page">
              {p.url && (
                <Image src={p.url} alt={`Photo ${i + 1}`} fill unoptimized className="object-cover" />
              )}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => setPhotos((ps) => ps.filter((x) => x.path !== p.path))}
                className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-white/90 text-ink outline-none hover:text-danger focus-visible:ring-2 focus-visible:ring-brand"
              >
                <CloseIcon size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
      {room > 0 && (
        <label className="flex min-h-12 cursor-pointer flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-panel px-4 py-3 text-sm text-ink-body hover:bg-page has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50">
          <ImageIcon size={20} className="text-brand" />
          <b>Add photos</b>
          <span className="text-ink-muted">· up to {maxVisitPhotos}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              // So the same photo can be picked again after removing it.
              e.target.value = "";
              if (files.length > 0) void add(files);
            }}
          />
        </label>
      )}
      {busy > 0 && (
        <p role="status" className="m-0 text-[13px] text-ink-muted">
          Uploading {busy} {busy === 1 ? "photo" : "photos"}…
        </p>
      )}
      {error && (
        <p role="alert" className="m-0 text-[13px] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
