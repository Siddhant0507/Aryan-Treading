/** Shared by the site visit screens and the server actions that check them. */

export const visitStages = [
  "Building permission",
  "Plinth checking",
  "Slab / RCC",
  "Finishing",
  "Occupancy certificate",
] as const;

export const maxVisitPhotos = 10;

export type VisitPhoto = {
  /** File in the visit-photos bucket. */
  path: string;
  /** Private link that works for an hour; null when it couldn't be made. */
  url: string | null;
};

export type SavedVisit = {
  id: string;
  project: { id: string; name: string };
  /** Null once their account is gone. */
  who: { id: string; name: string } | null;
  /** "24 Dec 2026" */
  date: string;
  stage: string;
  observations: string;
  issues: string | null;
  complete: number | null;
  next: string | null;
  photos: VisitPhoto[];
};

/** Choices in the visit form. Null when they can't be loaded. */
export type VisitOptions = {
  projects: { id: string; name: string }[] | null;
  /** Who can be picked under Visited by: the admin and active staff. Empty for staff. */
  people: { id: string; name: string }[] | null;
};
