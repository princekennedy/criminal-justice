"use client";

import { usePortal } from "@/lib/PortalContext";
import { Avatar } from "@/components/Avatar";

export function VictimsView() {
  const { state } = usePortal();
  return (
    <>
      <h2 className="text-xl font-bold text-white">Victims &amp; Witnesses</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.victims.map((v) => (
          <div key={v.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex gap-4">
            <Avatar name={v.name} photo={v.photo} className="w-16 h-16 rounded-xl" />
            <div className="text-xs space-y-1">
              <div className="font-bold text-white text-sm">
                {v.name}{" "}
                <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full ml-1">
                  {v.role}
                </span>
              </div>
              <div className="font-mono text-slate-400">
                ID: {v.idNumber} • {v.caseId}
              </div>
              <div className="text-slate-300">
                <strong>Next of Kin:</strong> {v.nextOfKin}
              </div>
              <p className="text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800 mt-1">
                {v.statement}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
