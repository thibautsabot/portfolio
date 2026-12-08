"use client";

/** Opens the browser's print dialog: "Save as PDF" there gives a CV (see the print styles of each section). */
export function PrintButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" onClick={() => window.print()}>
      {children}
    </button>
  );
}
