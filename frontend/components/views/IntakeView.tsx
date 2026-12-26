"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/lib/PortalContext";
import type { CaseRecord } from "@/lib/types";

export function IntakeView() {
  const { state, createCase } = usePortal();
  const router = useRouter();

  const [source, setSource] = useState("Walk-In Report");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("In Custody - Pending Bail");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [prosecutor, setProsecutor] = useState("");
  const [statement, setStatement] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [fileLabel, setFileLabel] = useState("Attach Documents / Evidence Photos");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const c: CaseRecord = {
      id: "",
      type,
      source,
      date: "",
      location,
      arrestStatus: status,
      appearanceDate: date.replace("T", " "),
      prosecutor: prosecutor || "Pending",
      defenseLawyer: "None",
      assignedTeam: "Unassigned",
      department: "Station Intake",
      statement,
      files: files ? Array.from(files).map((f) => f.name) : [],
      recordedBy: state.officer.name,
    };
    const ok = await createCase(c, files ? Array.from(files) : []);
    setSubmitting(false);
    if (ok) router.push("/dashboard");
  };

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-white">New Case Intake &amp; Statements</h2>
        <p className="text-xs text-slate-400">Register walk-in reports or field arrests with statements and document uploads.</p>
      </div>
      <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <span className="text-[10px] uppercase text-slate-400">Case Reference</span>
            <div className="text-xs text-slate-400">Assigned automatically by the server upon registration.</div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            >
              <option>Walk-In Report</option>
              <option>Field Arrest (On Scene)</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Case Type</label>
            <input
              required
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="e.g., Fraud, Theft, Assault"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Arrest Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            >
              <option>In Custody - Pending Bail</option>
              <option>Released on Bail</option>
              <option>Summons Issued / Ref # &amp; Date</option>
              <option>At Large</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Location</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Scene address"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Court / Appearance Date</label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 font-semibold block mb-1">Prosecutor / Lawyer</label>
            <input
              value={prosecutor}
              onChange={(e) => setProsecutor(e.target.value)}
              placeholder="Adv. Name (if assigned)"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
        <div>
          <label className="text-[11px] text-slate-400 font-semibold block mb-1">Written Statement</label>
          <textarea
            rows={3}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Enter complainant or officer statement..."
            className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
          />
        </div>
        <label className="flex items-center justify-center border-2 border-dashed border-slate-700 rounded-xl p-4 bg-slate-950/50 hover:border-sky-500 cursor-pointer text-xs text-slate-300">
          <i className="fa-solid fa-cloud-arrow-up text-sky-400 mr-2" />
          <span>{fileLabel}</span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              setFiles(e.target.files);
              setFileLabel(e.target.files && e.target.files.length ? `${e.target.files.length} file(s) attached` : "Attach Documents / Evidence Photos");
            }}
          />
        </label>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold"
          >
            <i className="fa-solid fa-check mr-1" />
            {submitting ? "Registering…" : "Register Case"}
          </button>
        </div>
      </form>
    </>
  );
}
