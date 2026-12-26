"use client";

import { PrintIcon } from "@/components/icons";
import { buttonClass } from "@/components/kit/buttons";

/** Opens the browser's print dialog, where "Save as PDF" is one of the printers. */
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={buttonClass("gold")}>
      <PrintIcon size={16} />
      Save as PDF
    </button>
  );
}
