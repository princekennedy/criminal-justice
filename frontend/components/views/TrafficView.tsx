"use client";

import { useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import type { TrafficVerification } from "@/lib/types";

export function TrafficView() {
  const { state, verifyTrafficRegistry, toast } = usePortal();
  const [plate, setPlate] = useState("");
  const [dl, setDl] = useState("");
  const [result, setResult] = useState<TrafficVerification | null>(null);
  const [verifying, setVerifying] = useState(false);

  const verifyVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() && !dl.trim()) {
      toast("Enter a license plate or driver license number to verify.", "warning");
      return;
    }
    setVerifying(true);
    try {
      const res = await verifyTrafficRegistry(plate, dl);
      setResult(res);
      toast(res.found ? `Registry record found (${res.reportRef}).` : "No matching registry record found.", res.found ? "success" : "warning");
    } catch {
      setResult(null);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-white">Vehicle &amp; Traffic Accidents &amp; Reports</h2>
        <p className="text-xs text-slate-400">
          Verify vehicle registration &amp; driver licenses, log dual statements, hospital records, court &amp;
          insurance.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-sm text-white">
          <i className="fa-solid fa-magnifying-glass text-amber-400 mr-2" />
          Live Registry &amp; License Verification
        </h3>
        <form onSubmit={verifyVehicle} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            placeholder="License Plate"
            className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
          />
          <input
            value={dl}
            onChange={(e) => setDl(e.target.value)}
            placeholder="Driver License #"
            className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
          />
          <button
            type="submit"
            disabled={verifying}
            className="rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold py-2 px-4"
          >
            <i className="fa-solid fa-shield-check mr-1.5" />
            {verifying ? "Verifying…" : "Verify Registry & License"}
          </button>
        </form>
        {result && (
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs fade-in">
            {result.found ? (
              <>
                <div className="flex flex-wrap gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    <i className="fa-solid fa-check mr-1" />
                    Registration: {result.regStatus || "Not recorded"}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 font-bold">
                    <i className="fa-solid fa-id-card mr-1" />
                    License: {result.licenseStatus || "Not recorded"}
                  </span>
                </div>
                <div className="text-slate-400 font-mono">
                  Report {result.reportRef} • {result.location || "—"} • {result.reportDate || "—"}
                </div>
              </>
            ) : (
              <div className="text-amber-300 font-semibold">
                <i className="fa-solid fa-triangle-exclamation mr-1.5" />
                No traffic registry record matches the supplied plate or license number.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {state.trafficReports.map((tr) => (
          <div key={tr.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-bold text-amber-400">{tr.id}</span>
                <span className="font-bold text-white ml-2">{tr.location}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {tr.regStatus}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
                  {tr.licenseStatus}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <strong className="text-sky-400 block mb-1">Victim Statement:</strong>
                {tr.victimStatement}
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <strong className="text-rose-400 block mb-1">Party at Fault Statement:</strong>
                {tr.faultStatement}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400 block">Court &amp; Judge</span>
                <span className="font-semibold text-white">
                  {tr.court} • {tr.judge}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Lawyers</span>
                <span className="font-semibold text-white">{tr.lawyers}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Insurance &amp; Settlement</span>
                <span className="font-semibold text-emerald-400">{tr.insuranceStatus}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span className="bg-slate-800 px-2.5 py-1 rounded-lg">
                <i className="fa-solid fa-hospital text-rose-400 mr-1" />
                {tr.hospitalFiles.join(", ")}
              </span>
              <span className="bg-slate-800 px-2.5 py-1 rounded-lg">
                <i className="fa-solid fa-camera text-sky-400 mr-1" />
                {tr.scenePhotos.join(", ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
