"use client";

import { useEffect, useMemo, useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import type { AdminRole } from "@/lib/types";

interface RoleForm {
  code: string;
  name: string;
  description: string;
  permissionIds: number[];
}

export function RolesView() {
  const { adminData, loadAdminData, createRole, updateRole, hasPermission } = usePortal();
  const canManage = hasPermission("admin:users");
  const [editing, setEditing] = useState<AdminRole | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<RoleForm>({ code: "", name: "", description: "", permissionIds: [] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const permissions = adminData.permissions;
  const permissionGroups = useMemo(() => {
    const groups = new Map<string, typeof permissions>();
    for (const p of permissions) {
      const group = p.code.split(":")[0] || "other";
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(p);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: "", name: "", description: "", permissionIds: [] });
    setShowForm(true);
  };

  const openEdit = (r: AdminRole) => {
    setEditing(r);
    setForm({
      code: r.code,
      name: r.name,
      description: r.description || "",
      permissionIds: r.permissions.map((p) => p.id),
    });
    setShowForm(true);
  };

  const togglePermission = (id: number) =>
    setForm((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(id)
        ? prev.permissionIds.filter((x) => x !== id)
        : [...prev.permissionIds, id],
    }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = editing
      ? await updateRole(editing.id, {
          name: form.name.trim(),
          description: form.description.trim() || null,
          permissionIds: form.permissionIds,
        })
      : await createRole({
          code: form.code.trim().toUpperCase(),
          name: form.name.trim(),
          description: form.description.trim() || null,
          permissionIds: form.permissionIds,
        });
    setSaving(false);
    if (ok) setShowForm(false);
  };

  if (!canManage) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
        You need <span className="font-mono text-sky-300">admin:users</span> permission to manage roles.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-user-tag text-indigo-400" /> User Management — Roles &amp; Permissions
          </h2>
          <p className="text-xs text-slate-400">
            Define roles and assign permission codes that control access across the portal and API.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
        >
          <i className="fa-solid fa-plus mr-1.5" /> Create Role
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">
              <i className="fa-solid fa-shield-halved text-indigo-400 mr-2" />
              {editing ? `Edit Role ${editing.name}` : "New Role"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              <i className="fa-solid fa-xmark mr-1" /> Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="block text-[11px] text-slate-400">
              Code *
              <input
                required
                disabled={Boolean(editing)}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. CASE_ANALYST"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white font-mono disabled:opacity-60"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Display Name *
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Case Analyst"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Description
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Scope of access"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-slate-400">Permissions ({form.permissionIds.length} selected)</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, permissionIds: adminData.permissions.map((p) => p.id) })}
                  className="text-[11px] text-sky-400 hover:text-sky-300"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, permissionIds: [] })}
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
              {permissionGroups.map(([module, perms]) => (
                <div key={module} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] font-bold uppercase text-sky-400 mb-2">{module}</div>
                  <div className="space-y-1.5">
                    {perms.map((p) => (
                      <label key={p.id} className="flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.permissionIds.includes(p.id)}
                          onChange={() => togglePermission(p.id)}
                          className="mt-0.5 accent-blue-600"
                        />
                        <span>
                          <span className="font-mono text-white">{p.code}</span>
                          {p.description && <span className="block text-[10px] text-slate-500">{p.description}</span>}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {saving ? "Saving…" : "Save Role"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {adminData.roles.map((r) => (
          <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{r.name}</span>
                  <span className="font-mono text-[10px] text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded-full">
                    {r.code}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{r.description || "No description"}</p>
              </div>
              <button
                onClick={() => openEdit(r)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold shrink-0"
              >
                <i className="fa-solid fa-pen mr-1" /> Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {r.permissions.map((p) => (
                <span
                  key={p.id}
                  className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/15 text-indigo-300"
                >
                  {p.code}
                </span>
              ))}
            </div>
            <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800">
              {r.permissions.length} permission(s)
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="font-bold text-sm text-white mb-3">
          <i className="fa-solid fa-key text-slate-400 mr-2" /> Available Permissions ({adminData.permissions.length})
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {adminData.permissions.map((p) => (
            <span
              key={p.id}
              title={p.description || p.code}
              className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-300"
            >
              {p.code}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
