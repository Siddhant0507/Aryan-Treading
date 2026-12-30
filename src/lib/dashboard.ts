import "server-only";

import { getBoardOptions } from "@/lib/board";
import { getFees } from "@/lib/fees";
import { getSavedProjects } from "@/lib/projects";
import { getVisits } from "@/lib/visits";

/** Starts loading everything the dashboard shows. Each card waits only for what it needs. */
export function getDashboardData() {
  return {
    projects: getSavedProjects(),
    /** Tasks and active staff. */
    board: getBoardOptions("admin"),
    fees: getFees(),
    visits: getVisits({ photos: false }),
  };
}

export type DashboardData = ReturnType<typeof getDashboardData>;
