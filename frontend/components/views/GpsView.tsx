"use client";

import { usePortal } from "@/lib/PortalContext";

export function GpsView() {
  const { state, checkInGPS } = usePortal();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">Field Activity &amp; GPS Tracker</h2>
          <p className="text-xs text-slate-400">
            Live sector radar for officers gathering evidence during active shifts.
          </p>
        </div>
        <button
          onClick={checkInGPS}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
        >
          <i className="fa-solid fa-location-crosshairs mr-1.5" />
          Check In / Record Current GPS
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl relative overflow-hidden h-80 flex items-center justify-center">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div className="w-48 h-48 rounded-full border border-sky-500/30 absolute" />
          <div className="w-72 h-72 rounded-full border border-sky-500/20 absolute" />
          {state.fieldLogs.map((l, i) => (
            <div
              key={`${l.officer}-${l.time}-${i}`}
              className="absolute flex flex-col items-center"
              style={{ top: `${25 + ((i * 24) % 50)}%`, left: `${24 + ((i * 27) % 55)}%` }}
            >
              <div className="relative">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 absolute inset-0 gps-ping" />
              </div>
              <span className="mt-1 text-[10px] font-bold bg-slate-950/90 text-white px-2 py-0.5 rounded">
                {l.officer}
              </span>
            </div>
          ))}
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
          <h3 className="font-bold text-xs uppercase text-slate-400">Recent Check-Ins</h3>
          {state.fieldLogs.map((l, i) => (
            <div key={`${l.officer}-${l.time}-${i}`} className="border-l-2 border-sky-500 pl-3 py-1 text-xs">
              <div className="font-bold text-white">{l.officer}</div>
              <div className="text-sky-400">{l.location}</div>
              <div className="font-mono text-[10px] text-slate-500">
                {l.coords} • {l.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
