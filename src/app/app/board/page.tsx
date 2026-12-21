import type { Metadata } from "next";

import { EmployeeBar } from "@/components/employee/employee-header";
import { MyBoard } from "@/components/employee/my-board";
import { FilterIcon } from "@/components/icons";
import { ComingSoon } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "My board" };

export default function MyBoardPage() {
  return (
    <>
      <EmployeeBar
        title="My board"
        action={
          <ComingSoon feature="Board filters">
            <button
              type="button"
              aria-label="Filter"
              className="flex size-11 flex-none items-center justify-center rounded-lg border border-[#3A4757] text-white hover:bg-navy-raised"
            >
              <FilterIcon />
            </button>
          </ComingSoon>
        }
      />
      <main className="mx-auto w-full max-w-6xl p-4 lg:px-8 lg:py-8">
        <MyBoard />
      </main>
    </>
  );
}
