"use client";

export function PrintButton() {
  return (
    <button type="button" className="rs-btn rs-print" onClick={() => window.print()}>
      Print
    </button>
  );
}
