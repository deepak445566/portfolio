"use client";

import { Printer } from "lucide-react";

/**
 * "Download PDF": opens the browser print dialog (choose "Save as PDF").
 * The A4 layout comes from the @media print rules in app/styles/components.css.
 * The document title is swapped while printing so the saved file gets a clean name.
 */
export function CvPrintButton({ label, fileName }: { label: string; fileName: string }) {
  function print() {
    const previous = document.title;
    const restore = () => {
      document.title = previous;
      window.removeEventListener("afterprint", restore);
    };
    document.title = fileName;
    window.addEventListener("afterprint", restore);
    window.print();
  }

  return (
    <button type="button" className="cv-print-btn" onClick={print}>
      <Printer size={16} aria-hidden="true" />
      <span className="font-bold text-sm whitespace-nowrap">{label}</span>
    </button>
  );
}
