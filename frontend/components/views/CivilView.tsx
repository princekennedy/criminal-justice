"use client";

import { usePortal } from "@/lib/PortalContext";

export function CivilView() {
  const { state, openModal } = usePortal();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">Civil Cases &amp; Registry (Non-Police Matters)</h2>
          <p className="text-xs text-slate-400">
            Wedding Registry, Divorce Processes, Property Disputes, Contracts, Custody &amp; Estates.
          </p>
        </div>
        <button
          onClick={() => openModal({ type: "civil" })}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
        >
          <i className="fa-solid fa-plus mr-1" />
          Register Civil Matter
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.civilCases.map((cv) => (
          <div key={cv.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-emerald-400 font-bold">{cv.id}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-200">
                {cv.status}
              </span>
            </div>
            <div className="text-[10px] uppercase tracking-wider text-sky-400 font-bold">{cv.category}</div>
            <h3 className="font-bold text-white text-sm">{cv.title}</h3>
            <p className="text-xs text-slate-300">
              <strong>Parties:</strong> {cv.parties}
            </p>
            <p className="text-xs text-slate-400">{cv.details}</p>
            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
              <span>Ref: {cv.ref}</span>
              <span>{cv.registrar}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
