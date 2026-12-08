import { ArrowLeft } from "lucide-react";
import React from "react";

export function AdminBackLink({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-4 inline-flex items-center gap-2 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-field transition-colors hover:text-jungle"
    >
      <ArrowLeft size={12} />
      {children}
    </button>
  );
}
