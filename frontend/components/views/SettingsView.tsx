"use client";

import { useEffect, useState } from "react";
import { usePortal } from "@/lib/PortalContext";

export function SettingsView() {
  const { state, hasPermission, saveSetting, refreshData } = usePortal();
  const canManage = hasPermission("settings:manage");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const startEdit = (key: string, value: string, description?: string | null) => {
    setEditingKey(key);
    setNewKey(key);
    setNewValue(value);
    setNewDescription(description || "");
  };

  const resetForm = () => {
    setEditingKey(null);
    setNewKey("");
    setNewValue("");
    setNewDescription("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await saveSetting(newKey.trim(), newValue.trim(), newDescription.trim() || undefined);
    setSaving(false);
    if (ok) resetForm();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-gear text-sky-400" /> Settings &amp; Configuration
          </h2>
          <p className="text-xs text-slate-400">
            System-wide configuration stored in the database and applied by the portal and API.
          </p>
        </div>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border ${
            canManage
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700"
          }`}
        >
          {canManage ? "Edit Access" : "Read Only"}
        </span>
      </div>

      {canManage && (
        <form
          onSubmit={submit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">
              <i className={`fa-solid ${editingKey ? "fa-pen-to-square" : "fa-plus"} text-sky-400 mr-2`} />
              {editingKey ? `Update Setting ${editingKey}` : "Add / Update Setting"}
            </h3>
            {editingKey && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-white"
              >
                <i className="fa-solid fa-xmark mr-1" /> Cancel
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="block text-[11px] text-slate-400">
              Key (lowercase dot-separated)
              <input
                required
                disabled={Boolean(editingKey)}
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="e.g. portal.name"
                pattern="[a-z0-9]+(\.[a-z0-9_]+)*"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono disabled:opacity-60"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Value
              <input
                required
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="Configuration value"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Description
              <input
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="What this setting controls"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              <i className="fa-solid fa-floppy-disk mr-1.5" />
              {saving ? "Saving…" : "Save Setting"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-white">
            <i className="fa-solid fa-sliders text-indigo-400 mr-2" /> Active Configurations
          </h3>
          <span className="text-xs text-slate-400">{state.settings.length} setting(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Key</th>
                <th className="p-3">Value</th>
                <th className="p-3">Description</th>
                <th className="p-3">Updated</th>
                {canManage && <th className="p-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.settings.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 5 : 4} className="p-6 text-center text-slate-500">
                    No configurations found.
                  </td>
                </tr>
              ) : (
                state.settings.map((s) => (
                  <tr key={s.key}>
                    <td className="p-3 font-mono font-bold text-sky-300">{s.key}</td>
                    <td className="p-3 text-white font-medium max-w-xs break-words">{s.value}</td>
                    <td className="p-3 text-slate-400">{s.description || "—"}</td>
                    <td className="p-3 font-mono text-slate-500">
                      {s.updatedAt ? new Date(s.updatedAt).toLocaleString("en-GB") : "—"}
                    </td>
                    {canManage && (
                      <td className="p-3 text-right">
                        <button
                          onClick={() => startEdit(s.key, s.value, s.description)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                        >
                          <i className="fa-solid fa-pen mr-1" /> Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
