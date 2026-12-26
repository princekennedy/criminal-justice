"use client";

import { useMemo, useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import type { CivilCase } from "@/lib/types";

export function CivilView() {
  const { state, openModal, saveCivil, updateCivil, hasPermission } = usePortal();
  const canEdit = hasPermission("civil:update");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [editing, setEditing] = useState<CivilCase | null>(null);

  const categories = useMemo(() => ["All", ...Array.from(new Set(state.civilCases.map((c) => c.category)))], [state.civilCases]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return state.civilCases.filter((c) => {
      if (cat !== "All" && c.category !== cat) return false;
      if (!needle) return true;
      return [c.id, c.title, c.parties, c.ref, c.status, c.registrar, c.details].some((v) => (v || "").toLowerCase().includes(needle));
    });
  }, [state.civilCases, q, cat]);

  const byCategory = useMemo(() => {
    const m = new Map<string, CivilCase[]>();
    for (const c of rows) {
      const k = c.category || "Other";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(c);
    }
    return Array.from(m.entries());
  }, [rows]);

  const exportCsv = () => {
    const header = ["id", "category", "title", "parties", "ref", "registrar", "status", "details"];
    const esc = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [header.join(","), ...rows.map((c) => [c.id, c.category, c.title, c.parties, c.ref, c.registrar, c.status, c.details].map(esc).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "civil-registry.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const printRecord = (cv: CivilCase) => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${cv.id} - Civil Record</title>
      <style>body{font-family:system-ui,Segoe UI,Arial,sans-serif;padding:32px;color:#111}h1{font-size:20px;margin:0 0 4px}.muted{color:#555;font-size:12px}
      .grid{display:grid;grid-template-columns:160px 1fr;gap:6px 16px;margin-top:18px;font-size:13px}.k{font-weight:600;color:#333}.box{margin-top:18px;padding:12px;border:1px solid #ddd;border-radius:8px;font-size:13px}
      hr{margin:18px 0;border:none;border-top:1px solid #ddd}</style></head><body>
      <h1>ShieldOps RMS — Civil / Registry Record</h1><div class="muted">Generated ${new Date().toLocaleString()}</div><hr/>
      <div class="grid">
        <div class="k">Reference</div><div>${cv.id} (${cv.ref})</div>
        <div class="k">Category</div><div>${cv.category}</div>
        <div class="k">Title</div><div>${cv.title}</div>
        <div class="k">Parties</div><div>${cv.parties}</div>
        <div class="k">Registrar</div><div>${cv.registrar}</div>
        <div class="k">Status</div><div>${cv.status}</div>
      </div><div class="box"><div class="k" style="margin-bottom:6px">Details / Notes</div>${(cv.details||"-").replace(/</g,"&lt;")}</div>
      <script>window.onload=()=>window.print()</script></body></html>`;
    const w = window.open("", "_blank"); if (w) { w.document.write(html); w.document.close(); }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-scale-balanced text-emerald-400" /> Civil Cases &amp; Public Registry
          </h2>
          <p className="text-xs text-slate-400">Wedding Registry, Divorce, Property, Contracts, Custody &amp; Estates.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"><i className="fa-solid fa-file-export mr-1" /> Export CSV</button>
          <button onClick={() => openModal({ type: "civil" })} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"><i className="fa-solid fa-plus mr-1" /> Register Civil Matter</button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-3 items-end">
        <label className="block text-[11px] text-slate-400 flex-1 min-w-[220px]">Search records
          <div className="relative mt-1">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, parties, ref, registrar..." className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-200" />
          </div>
        </label>
        <label className="block text-[11px] text-slate-400">Category
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="mt-1 block bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 min-w-[200px]">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <div className="text-[11px] text-slate-500 pb-2">{rows.length} record(s)</div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">No civil records match the current filters.</div>
      ) : (
        <div className="space-y-5">
          {byCategory.map(([category, items]) => (
            <section key={category} className="space-y-3">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-folder-open text-emerald-400 text-sm" />
                <h3 className="text-sm font-bold text-white">{category}</h3>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">{items.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((cv) => (
                  <div key={cv.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-emerald-400 font-bold">{cv.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-200">{cv.status}</span>
                    </div>
                    <h4 className="font-bold text-white text-sm">{cv.title}</h4>
                    <p className="text-xs text-slate-300"><strong>Parties:</strong> {cv.parties}</p>
                    <p className="text-xs text-slate-400 flex-1">{cv.details}</p>
                    <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
                      <span>Ref: {cv.ref}</span><span>{cv.registrar}</span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      {canEdit && <button onClick={() => setEditing(cv)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold"><i className="fa-solid fa-pen mr-1" />Edit</button>}
                      <button onClick={() => printRecord(cv)} className="px-2.5 py-1.5 rounded-lg bg-sky-700/80 hover:bg-sky-600 text-white text-[11px] font-semibold"><i className="fa-solid fa-print mr-1" />Print certificate</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {editing && (
        <EditCivilModal
          item={editing}
          onClose={() => setEditing(null)}
          onSave={async (d) => {
            await updateCivil(d as CivilCase);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function EditCivilModal({
  item,
  onClose,
  onSave,
}: {
  item: CivilCase;
  onClose: () => void;
  onSave: (d: Partial<CivilCase> & { category: string; title: string; parties: string; details: string }) => Promise<void>;
}) {
  const [form, setForm] = useState({ category: item.category, title: item.title, parties: item.parties, ref: item.ref, registrar: item.registrar, status: item.status, details: item.details });
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({ id: item.id, apiId: item.apiId, ...form });
    setSaving(false);
  };
  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form onSubmit={submit} className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-xl p-6 space-y-4 text-slate-100 fade-in">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white"><i className="fa-solid fa-pen-to-square text-emerald-400 mr-2" />Edit Civil Record <span className="font-mono text-emerald-400">{item.id}</span></h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white"><i className="fa-solid fa-xmark" /></button>
        </div>
        <label className="block text-[11px] text-slate-400">Category
          <select value={form.category} onChange={set("category")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white">
            {["Wedding Registry / Marriage Licenses","Divorce Processes","Property & Land Disputes","Contract & Debt Claims","Child Custody / Family Matters","Estate / Probate"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block text-[11px] text-slate-400">Title<input value={form.title} onChange={set("title")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white" /></label>
        <label className="block text-[11px] text-slate-400">Parties<input value={form.parties} onChange={set("parties")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white" /></label>
        <div className="grid grid-cols-3 gap-3">
          <label className="block text-[11px] text-slate-400">Ref / Cert No.<input value={form.ref} onChange={set("ref")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono" /></label>
          <label className="block text-[11px] text-slate-400">Registrar<input value={form.registrar} onChange={set("registrar")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white" /></label>
          <label className="block text-[11px] text-slate-400">Status<input value={form.status} onChange={set("status")} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white" /></label>
        </div>
        <label className="block text-[11px] text-slate-400">Details / Notes<textarea value={form.details} onChange={set("details")} rows={4} className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white" /></label>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold">{saving ? "Saving…" : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}
