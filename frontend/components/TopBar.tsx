"use client";

import { usePortal, formatTime } from "@/lib/PortalContext";
import { Avatar } from "./Avatar";

const STATUS_STYLES: Record<string, string> = {
  "On Duty": "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  "In Field": "bg-sky-500/20 text-sky-300 border-sky-500/40",
  "Out on Break": "bg-amber-500/20 text-amber-300 border-amber-500/40",
};
const ROLE_STYLES: Record<string, string> = {
  "Super Admin": "bg-rose-500/20 text-rose-300 border-rose-500/40",
};

export function TopBar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { state, toggleBreak, toggleClock } = usePortal();
  const { officer } = state;

  const statusClass =
    STATUS_STYLES[officer.status] ?? "bg-slate-700 text-slate-300 border-slate-600";
  const roleClass = ROLE_STYLES[officer.role] ?? "bg-sky-500/20 text-sky-300 border-sky-500/40";

  return (
    <header className="bg-slate-900/95 backdrop-blur border-b border-slate-800 sticky top-0 z-30 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
        >
          <i className="fa-solid fa-bars text-lg" />
        </button>
        <Avatar name={officer.name} photo={officer.photo} className="w-10 h-10" />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-white text-sm truncate">{officer.name}</span>
            <span className="text-[11px] font-mono font-semibold bg-slate-800 text-sky-300 px-2 py-0.5 rounded border border-slate-700">
              {officer.badge}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleClass}`}>
              {officer.role}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
              {officer.status}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            <i className="fa-solid fa-building-shield mr-1 text-slate-500" />
            {officer.unit}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="bg-slate-950 border border-slate-700 text-white px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-mono">
          <i className="fa-regular fa-clock text-sky-400" />
          <span className="text-slate-400 hidden sm:inline">Shift:</span>
          <span className="font-bold tracking-wider">{formatTime(officer.shiftSeconds)}</span>
        </div>
        <button
          onClick={toggleBreak}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition flex items-center gap-1.5"
        >
          {officer.onBreak ? (
            <>
              <i className="fa-solid fa-play" />
              <span>End Break</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-mug-hot" />
              <span>Start Break</span>
            </>
          )}
        </button>
        <button
          onClick={toggleClock}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 transition flex items-center gap-1.5"
        >
          {officer.clockedIn ? (
            <>
              <i className="fa-solid fa-power-off" />
              <span>Clock Out</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-right-to-bracket" />
              <span>Clock In</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
