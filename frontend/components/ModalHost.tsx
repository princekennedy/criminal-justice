"use client";

import { useState } from "react";
import { usePortal } from "@/lib/PortalContext";

export function ModalHost() {
  const { modal, closeModal, confirmDelete, saveCivil } = usePortal();

  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto scrollbar-thin fade-in text-slate-100">
        {modal.type === "confirmDelete" && (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <i className="fa-solid fa-triangle-exclamation text-lg" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Are you sure you want to delete?</h3>
                <p className="text-xs text-slate-400 mt-1">
                  You are about to remove <strong className="text-white">{modal.title}</strong> from{" "}
                  <strong className="text-sky-400">{modal.sourceModule}</strong>. It will be automatically backed up
                  into the <strong>Cloud Backup Vault</strong> so it can be restored if deleted by mistake.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmDelete(modal.caseId)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
              >
                Yes, Verify &amp; Delete to Vault
              </button>
            </div>
          </div>
        )}
        {modal.type === "civil" && <CivilMatterForm onSave={saveCivil} onCancel={closeModal} />}
      </div>
    </div>
  );
}

function CivilMatterForm({
  onSave,
  onCancel,
}: {
  onSave: (data: { category: string; title: string; parties: string; details: string }) => void;
  onCancel: () => void;
}) {
  const [category, setCategory] = useState("Wedding Registry / Marriage Licenses");
  const [title, setTitle] = useState("");
  const [parties, setParties] = useState("");
  const [details, setDetails] = useState("");

  return (
    <div className="p-6 space-y-4">
      <h3 className="text-base font-bold text-white">Register New Civil Matter</h3>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
      >
        <option>Wedding Registry / Marriage Licenses</option>
        <option>Divorce Processes</option>
        <option>Property &amp; Land Disputes</option>
        <option>Contract &amp; Debt Claims</option>
        <option>Child Custody / Family Matters</option>
        <option>Estate / Probate</option>
      </select>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Matter Title (e.g., Smith & Jones Marriage)"
        className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
      />
      <input
        value={parties}
        onChange={(e) => setParties(e.target.value)}
        placeholder="Parties Involved"
        className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
      />
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        rows={2}
        placeholder="Certificate #, witnesses, mediation or custody notes..."
        className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
      />
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave({ category, title, parties, details })}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
        >
          Save Record
        </button>
      </div>
    </div>
  );
}
