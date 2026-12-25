"use client";

import { useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import { Avatar } from "@/components/Avatar";
import type { BiometricType } from "@/lib/types";

const BIOMETRICS: {
  key: BiometricType;
  label: string;
  icon: string;
  col: string;
  meta: (s: {
    biometrics: {
      fingerprint: { captured: boolean; hash: string };
      facial: { captured: boolean; score: string };
      voice: { captured: boolean; id: string };
      dna: { captured: boolean; kit: string };
    };
  }) => string;
}[] = [
  {
    key: "fingerprint",
    label: "Fingerprint Scan",
    icon: "fa-fingerprint",
    col: "text-sky-400",
    meta: (s) => s.biometrics.fingerprint.hash || "Ready to scan",
  },
  {
    key: "facial",
    label: "Facial Recognition",
    icon: "fa-face-viewfinder",
    col: "text-indigo-400",
    meta: (s) => s.biometrics.facial.score || "Ready to match",
  },
  {
    key: "voice",
    label: "Voice Recognition",
    icon: "fa-microphone-lines",
    col: "text-emerald-400",
    meta: (s) => s.biometrics.voice.id || "Ready to record",
  },
  {
    key: "dna",
    label: "DNA Profile Match",
    icon: "fa-dna",
    col: "text-rose-400",
    meta: (s) => s.biometrics.dna.kit || "Ready to log",
  },
];

export function SuspectsView() {
  const { state, runBiometric, loadingData } = usePortal();
  const [selectedId, setSelectedId] = useState(state.suspects[0]?.id ?? "");
  const s = state.suspects.find((x) => x.id === selectedId) ?? state.suspects[0];
  if (!s) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
        {loadingData ? "Loading suspects from server…" : "No suspect records found in the database."}
      </div>
    );
  }

  const repeat = s.priorArrests.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">Accused Profiling &amp; Real-Time Biometrics</h2>
          <p className="text-xs text-slate-400">Fingerprints, Facial Recognition, Voice Recognition &amp; DNA Matching.</p>
        </div>
        <div className="flex gap-2">
          {state.suspects.map((x) => (
            <button
              key={x.id}
              onClick={() => setSelectedId(x.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                x.id === s.id
                  ? "bg-blue-600 text-white border-blue-500"
                  : "bg-slate-900 text-slate-300 border-slate-700"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center space-y-3">
          <Avatar name={s.name} photo={s.photo} className="w-24 h-24 rounded-2xl mx-auto text-2xl" />
          <h3 className="font-bold text-white">{s.name}</h3>
          <p className="text-xs font-mono text-slate-400">
            ID: {s.idNumber} • {s.caseId}
          </p>
          <span
            className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full border ${
              repeat
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
            }`}
          >
            {repeat ? `Repeat Offender (${s.priorArrests.length} Priors)` : "First-Time Offender"}
          </span>
          <div className="text-left pt-3 border-t border-slate-800 text-xs space-y-1">
            <div className="text-slate-400">Prior History:</div>
            {repeat ? (
              s.priorArrests.map((p) => (
                <div key={p.date} className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <strong>{p.charge}</strong>
                  <div className="text-[10px] text-slate-400">
                    {p.date} • {p.outcome}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-emerald-400 text-[11px]">Clean record.</div>
            )}
          </div>
        </div>
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BIOMETRICS.map(({ key, label, icon, col, meta }) => {
            const b = s.biometrics[key];
            const ok = b.captured;
            return (
              <div
                key={key}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">
                      <i className={`fa-solid ${icon} ${col} mr-1.5`} />
                      {label}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ok ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {ok ? "Verified" : "Pending"}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 mb-4">{meta(s)}</p>
                </div>
                <button
                  onClick={() => runBiometric(s.id, key)}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-white text-xs font-semibold transition"
                >
                  Run {label}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
