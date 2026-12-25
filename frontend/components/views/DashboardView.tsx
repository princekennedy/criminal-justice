"use client";

import Link from "next/link";
import { usePortal } from "@/lib/PortalContext";

export function DashboardView() {
  const { state, autoAssignNext } = usePortal();
  const pendingBail = state.cases.filter((c) => c.arrestStatus.includes("Custody")).length;

  const stats: [string, number, string, string][] = [
    ["Active Criminal", state.cases.length, "fa-folder-open", "text-sky-400"],
    ["Pending Bail", pendingBail, "fa-handcuffs", "text-rose-400"],
    ["Traffic Reports", state.trafficReports.length, "fa-car-burst", "text-amber-400"],
    ["Civil Matters", state.civilCases.length, "fa-scale-balanced", "text-emerald-400"],
    ["Dormant Flagged", state.dormantCases.length, "fa-flag", "text-orange-400"],
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Command Dashboard &amp; Officer Rotation</h2>
          <p className="text-xs text-slate-400">
            Real-time overview across Criminal, Traffic, Civil &amp; Dormant divisions.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/intake"
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            <i className="fa-solid fa-plus mr-1" />
            New Case
          </Link>
          <Link
            href="/traffic"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"
          >
            <i className="fa-solid fa-car-burst mr-1 text-amber-400" />
            Traffic Report
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {stats.map(([label, val, ic, col]) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-[11px] font-semibold mb-1.5">
              <span>{label}</span>
              <i className={`fa-solid ${ic} ${col}`} />
            </div>
            <div className="text-2xl font-extrabold text-white">{val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-white">Officer Rotation Queue</h3>
              <p className="text-[11px] text-slate-400">Unassigned officers receive new cases automatically.</p>
            </div>
            <button
              onClick={autoAssignNext}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <i className="fa-solid fa-rotate" /> Auto-Assign Next
            </button>
          </div>
          <div className="divide-y divide-slate-800">
            {state.officersRoster.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                No active officers in directory yet.
              </div>
            ) : (
              state.officersRoster.map((o) => (
              <div key={o.id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">
                    {o.name} <span className="font-mono text-slate-400">{o.badge}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {o.unit} • {o.activeCases} active case(s)
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    o.activeCases === 0
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                      : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}
                >
                  {o.activeCases === 0 ? "Available" : o.status}
                </span>
              </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h3 className="font-bold text-sm text-white">Department Transfer Tracker</h3>
            <p className="text-[11px] text-slate-400">
              Cases moved to specialist units (CID, Forensics, Traffic, Family Court).
            </p>
          </div>
          <div className="divide-y divide-slate-800">
            {state.cases.map((c) => (
              <div key={c.id} className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">
                    <span className="font-mono text-sky-400 mr-1.5">{c.id}</span>
                    {c.type}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">Team: {c.assignedTeam}</div>
                </div>
                <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  {c.department}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
