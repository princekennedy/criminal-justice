"use client";

import { usePortal } from "@/lib/PortalContext";
import type { ToastType } from "@/lib/types";

const COLORS: Record<ToastType, string> = {
  success: "bg-emerald-600 text-white border-emerald-400",
  info: "bg-slate-800 text-sky-200 border-sky-500/50",
  warning: "bg-amber-600 text-white border-amber-400",
  danger: "bg-rose-600 text-white border-rose-400",
};

export function ToastContainer() {
  const { toasts } = usePortal();
  return (
    <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto border px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2.5 fade-in ${COLORS[t.type]}`}
        >
          <i className="fa-solid fa-circle-info" />
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
