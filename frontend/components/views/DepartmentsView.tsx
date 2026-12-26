"use client";

import { useEffect, useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import type { Department } from "@/lib/types";

interface DeptForm {
  name: string;
  code: string;
  description: string;
  phone: string;
  email: string;
  active: boolean;
}

const emptyForm: DeptForm = {
  name: "",
  code: "",
  description: "",
  phone: "",
  email: "",
  active: true,
};

export function DepartmentsView() {
  const {
    adminData,
    loadAdminData,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    hasPermission,
  } = usePortal();
  const canManage = hasPermission("admin:users");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DeptForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (d: Department) => {
    setEditing(d);
    setForm({
      name: d.name,
      code: d.code || "",
      description: d.description || "",
      phone: d.phone || "",
      email: d.email || "",
      active: d.active,
    });
    setShowForm(true);
  };

  const set = <K extends keyof DeptForm>(key: K, value: DeptForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      active: form.active,
    };
    const ok = editing
      ? await updateDepartment(editing.id, payload)
      : await createDepartment(payload);
    setSaving(false);
    if (ok) setShowForm(false);
  };

  const handleDelete = async (d: Department) => {
    if (!window.confirm(`Delete department ${d.name}?`)) return;
    await deleteDepartment(d.id);
  };

  if (!canManage) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
        You need <span className="font-mono text-sky-300">admin:users</span> permission to manage departments.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-building text-emerald-400" /> User Management — Departments
          </h2>
          <p className="text-xs text-slate-400">
            Organize officers into departments for assignment, directory and reporting.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
        >
          <i className="fa-solid fa-plus mr-1.5" /> Create Department
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">
              <i className="fa-solid fa-building-user text-emerald-400 mr-2" />
              {editing ? `Edit Department ${editing.name}` : "New Department"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              <i className="fa-solid fa-xmark mr-1" /> Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <label className="block text-[11px] text-slate-400">
              Name *
              <input
                required
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Criminal Investigations"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Code *
              <input
                required
                value={form.code}
                onChange={(e) => set("code", e.target.value)}
                placeholder="e.g. CID"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white font-mono"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Phone
              <input
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="Contact number"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="department@shieldops.gov"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400 sm:col-span-2">
              Description
              <input
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Department mandate"
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="flex items-end gap-2 pb-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => set("active", e.target.checked)}
                className="accent-blue-600"
              />
              Active department
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {saving ? "Saving…" : editing ? "Save Changes" : "Save Department"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-white">Departments</h3>
          <span className="text-xs text-slate-400">{adminData.departments.length} department(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Code</th>
                <th className="p-3">Description</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {adminData.loading && adminData.departments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Loading departments…
                  </td>
                </tr>
              ) : adminData.departments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No departments found.
                  </td>
                </tr>
              ) : (
                adminData.departments.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3 font-bold text-white">{d.name}</td>
                    <td className="p-3 font-mono text-sky-300">{d.code}</td>
                    <td className="p-3 text-slate-400">{d.description || "—"}</td>
                    <td className="p-3 text-slate-300">
                      {d.phone || "—"}
                      {d.email && <div className="text-[10px] text-slate-500">{d.email}</div>}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.active
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {d.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => openEdit(d)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                      >
                        <i className="fa-solid fa-pen mr-1" /> Edit
                      </button>
                      <button
                        onClick={() => void handleDelete(d)}
                        className="px-2.5 py-1 rounded-lg bg-rose-900/50 hover:bg-rose-700 text-rose-200 font-semibold"
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </td>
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
