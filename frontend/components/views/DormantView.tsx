"use client";

import { usePortal } from "@/lib/PortalContext";

export function DormantView() {
  const { state, reassignDormant } = usePortal();
  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-white">Dormant &amp; Unresolved Files</h2>
        <p className="text-xs text-slate-400">Cold or stalled cases flagged for re-assignment and resolution.</p>
      </div>
      <div className="space-y-3">
        {state.dormantCases.map((d) => (
          <div
            key={d.id}
            className={`bg-slate-900 border ${
              d.severity === "Critical" ? "border-rose-500/50" : "border-amber-500/40"
            } rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3`}
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs font-bold text-white">{d.id}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    d.severity === "Critical"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  <i className="fa-solid fa-flag mr-1" />
                  {d.daysInactive} Days Inactive
                </span>
              </div>
              <div className="font-bold text-sm text-white">{d.title}</div>
              <div className="text-xs text-slate-400">
                Last activity: {d.lastActivity} • Missing:{" "}
                <span className="text-amber-300">{d.missing}</span>
              </div>
            </div>
            <button
              onClick={() => reassignDormant(d.id)}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
            >
              Flag &amp; Re-assign to Officer
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
