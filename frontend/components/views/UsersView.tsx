"use client";

import { useEffect, useMemo, useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import type { AdminUser } from "@/lib/types";

interface UserForm {
  email: string;
  username: string;
  password: string;
  fullName: string;
  badgeId: string;
  unit: string;
  departmentId: string;
  roleIds: number[];
  active: boolean;
}

const emptyForm: UserForm = {
  email: "",
  username: "",
  password: "",
  fullName: "",
  badgeId: "",
  unit: "",
  departmentId: "",
  roleIds: [],
  active: true,
};

export function UsersView() {
  const {
    state,
    adminData,
    loadAdminData,
    createUser,
    updateUser,
    deleteUser,
    hasPermission,
    isSuperAdmin,
  } = usePortal();
  const canManage = hasPermission("admin:users");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return adminData.users.filter((u) => {
      if (roleFilter && !u.roles.some((r) => r.code === roleFilter)) return false;
      if (!q) return true;
      return [u.username, u.email, u.fullName, u.badgeId, u.unit, u.departmentName]
        .some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [adminData.users, query, roleFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, roleIds: adminData.roles[0] ? [adminData.roles[0].id] : [] });
    setShowForm(true);
  };

  const openEdit = (u: AdminUser) => {
    setEditing(u);
    setForm({
      email: u.email || "",
      username: u.username,
      password: "",
      fullName: u.fullName || "",
      badgeId: u.badgeId || "",
      unit: u.unit || "",
      departmentId: u.departmentId ? String(u.departmentId) : "",
      roleIds: u.roles.map((r) => r.id),
      active: u.active,
    });
    setShowForm(true);
  };

  const set = <K extends keyof UserForm>(key: K, value: UserForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const toggleRole = (id: number) =>
    setForm((prev) => ({
      ...prev,
      roleIds: prev.roleIds.includes(id)
        ? prev.roleIds.filter((r) => r !== id)
        : [...prev.roleIds, id],
    }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    let ok = false;
    if (editing) {
      ok = await updateUser(editing.id, {
        email: form.email.trim(),
        fullName: form.fullName.trim() || null,
        badgeId: form.badgeId.trim() || null,
        unit: form.unit.trim() || null,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        roleIds: form.roleIds,
        active: form.active,
      });
    } else {
      ok = await createUser({
        email: form.email.trim(),
        username: form.username.trim(),
        password: form.password,
        fullName: form.fullName.trim() || null,
        badgeId: form.badgeId.trim() || null,
        unit: form.unit.trim() || null,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        roleIds: form.roleIds,
        active: form.active,
      });
    }
    setSaving(false);
    if (ok) setShowForm(false);
  };

  const handleToggleActive = async (u: AdminUser) => {
    await updateUser(u.id, { active: !u.active });
  };

  const handleDelete = async (u: AdminUser) => {
    if (!window.confirm(`Delete user ${u.email}? This disables their portal access.`)) return;
    await deleteUser(u.id);
  };

  if (!canManage) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
        You need <span className="font-mono text-sky-300">admin:users</span> permission to manage users.
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-user-group text-sky-400" /> User Management — Users
          </h2>
          <p className="text-xs text-slate-400">
            Manage portal accounts, badge details, departments, roles and access status.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
        >
          <i className="fa-solid fa-user-plus mr-1.5" /> Create User
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">
              <i className="fa-solid fa-user-pen text-sky-400 mr-2" />
              {editing ? `Edit User ${editing.username}` : "New User"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              <i className="fa-solid fa-xmark mr-1" /> Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <label className="block text-[11px] text-slate-400">
              Email *
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Username *
              <input
                required
                disabled={Boolean(editing)}
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white disabled:opacity-60"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              {editing ? "New Password (optional)" : "Password *"}
              <input
                required={!editing}
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Full Name
              <input
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Badge ID
              <input
                value={form.badgeId}
                onChange={(e) => set("badgeId", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white font-mono"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Station / Unit
              <input
                value={form.unit}
                onChange={(e) => set("unit", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Department
              <select
                value={form.departmentId}
                onChange={(e) => set("departmentId", e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              >
                <option value="">No Department</option>
                {adminData.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-end gap-2 pb-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => set("active", e.target.checked)}
                className="accent-blue-600"
              />
              Active account
            </label>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 mb-2">Roles</div>
            <div className="flex flex-wrap gap-2">
              {adminData.roles.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => toggleRole(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    form.roleIds.includes(r.id)
                      ? "bg-blue-600 border-blue-500 text-white"
                      : "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <i className="fa-solid fa-user-tag mr-1" /> {r.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              {saving ? "Saving…" : editing ? "Save Changes" : "Save User"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-3 items-end">
        <label className="block text-[11px] text-slate-400 flex-1 min-w-[220px]">
          Search users
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, email, badge, unit, department..."
            className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
          />
        </label>
        <label className="block text-[11px] text-slate-400">
          Role
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="mt-1 block bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200"
          >
            <option value="">All Roles</option>
            {adminData.roles.map((r) => (
              <option key={r.id} value={r.code}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <div className="text-[11px] text-slate-500 pb-2">{rows.length} user(s)</div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Badge / Unit</th>
                <th className="p-3">Department</th>
                <th className="p-3">Roles</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {adminData.loading && adminData.users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    Loading users…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                rows.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3">
                      <div className="font-bold text-white">{u.fullName || u.username}</div>
                      <div className="font-mono text-[10px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="p-3 text-slate-300">
                      <span className="font-mono text-sky-300">{u.badgeId || "—"}</span>
                      <div className="text-[10px] text-slate-400">{u.unit || "—"}</div>
                    </td>
                    <td className="p-3 text-slate-300">{u.departmentName || "—"}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r) => (
                          <span
                            key={r.id}
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300"
                          >
                            {r.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.active
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {u.active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => openEdit(u)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                      >
                        <i className="fa-solid fa-pen mr-1" /> Edit
                      </button>
                      <button
                        onClick={() => void handleToggleActive(u)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                      >
                        {u.active ? "Disable" : "Enable"}
                      </button>
                      {isSuperAdmin && u.id !== state.officer.apiId && (
                        <button
                          onClick={() => void handleDelete(u)}
                          className="px-2.5 py-1 rounded-lg bg-rose-900/50 hover:bg-rose-700 text-rose-200 font-semibold"
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      )}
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
