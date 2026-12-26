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
    meta: (s) => s.biometrics.fingerprint.hash || "Not recorded",
  },
  {
    key: "facial",
    label: "Facial Recognition",
    icon: "fa-face-viewfinder",
    col: "text-indigo-400",
    meta: (s) => s.biometrics.facial.score || "Not recorded",
  },
  {
    key: "voice",
    label: "Voice Recognition",
    icon: "fa-microphone-lines",
    col: "text-emerald-400",
    meta: (s) => s.biometrics.voice.id || "Not recorded",
  },
  {
    key: "dna",
    label: "DNA Profile Match",
    icon: "fa-dna",
    col: "text-rose-400",
    meta: (s) => s.biometrics.dna.kit || "Not recorded",
  },
];

export function SuspectsView() {
  const { state, saveBiometric, loadingData, hasPermission } = usePortal();
  const canCapture = hasPermission("suspects:update");
  const [selectedId, setSelectedId] = useState(state.suspects[0]?.id ?? "");
  const [capture, setCapture] = useState<BiometricType | null>(null);
  const [captureValue, setCaptureValue] = useState("");
  const [saving, setSaving] = useState(false);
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
                  disabled={!canCapture}
                  onClick={() => { setCapture(key); setCaptureValue(""); }}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-semibold transition"
                >
                  <i className="fa-solid fa-pen-to-square mr-1.5" />
                  {ok ? "Update" : "Record"} {label}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {capture && s && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setCapture(null); }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              await saveBiometric(s.id, capture, captureValue);
              setSaving(false);
              setCapture(null);
            }}
            className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 text-slate-100 fade-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                <i className="fa-solid fa-fingerprint text-sky-400 mr-2" />
                Record {BIOMETRICS.find((b) => b.key === capture)?.label}
              </h3>
              <button type="button" onClick={() => setCapture(null)} className="text-slate-400 hover:text-white">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Enter the verified reference captured by the biometric device for {s.name}. The value is
              saved directly to the suspect record.
            </p>
            <label className="block text-[11px] text-slate-400">
              {capture === "fingerprint" && "Fingerprint Hash / Template ID"}
              {capture === "facial" && "Facial Match Score"}
              {capture === "voice" && "Voice Print ID"}
              {capture === "dna" && "DNA Kit / Profile ID"}
              <input
                required
                value={captureValue}
                onChange={(e) => setCaptureValue(e.target.value)}
                placeholder="Verified device reference"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setCapture(null)} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold">
                {saving ? "Saving…" : "Save Record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
