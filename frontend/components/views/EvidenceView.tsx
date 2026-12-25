"use client";

import { usePortal } from "@/lib/PortalContext";

export function EvidenceView() {
  const { state, markReturned } = usePortal();
  return (
    <>
      <h2 className="text-xl font-bold text-white">Evidence Locker &amp; Personal Belongings</h2>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 font-bold text-sm text-white">
          Evidence Locker Items ({state.evidence.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Description</th>
                <th className="p-3">Case</th>
                <th className="p-3">Storage Bin</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.evidence.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No evidence items recorded yet.
                  </td>
                </tr>
              ) : (
                state.evidence.map((e) => (
                  <tr key={e.id}>
                    <td className="p-3 font-mono text-sky-400">{e.id}</td>
                    <td className="p-3 font-semibold text-white">{e.desc}</td>
                    <td className="p-3 font-mono text-slate-300">{e.caseId}</td>
                    <td className="p-3 font-mono text-slate-400">{e.bin}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 font-bold text-sm text-white">
          Suspect Personal Belongings (Custody Log)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Suspect / Case</th>
                <th className="p-3">Locker Bin</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.belongings.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-semibold text-white">{b.item}</td>
                  <td className="p-3 text-slate-300">
                    {b.suspect} <span className="font-mono text-slate-500">({b.caseId})</span>
                  </td>
                  <td className="p-3 font-mono text-sky-400">{b.bin}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        b.status === "Returned to Owner"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.returnedAt && <div className="text-[10px] text-slate-500 mt-0.5">{b.returnedAt}</div>}
                  </td>
                  <td className="p-3 text-right">
                    {b.status !== "Returned to Owner" ? (
                      <button
                        onClick={() => markReturned(b.id)}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                      >
                        Mark Returned (Sign Off)
                      </button>
                    ) : (
                      <span className="text-slate-500">Signed Off</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
