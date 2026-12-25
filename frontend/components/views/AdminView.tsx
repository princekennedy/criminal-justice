"use client";

import { useCallback, useEffect, useState } from "react";
import { usePortal } from "@/lib/PortalContext";
import { adminApi, ApiError, unwrapList } from "@/lib/api";
import type { AdminRole, AdminUser, Department } from "@/lib/types";

export function AdminView() {
  const {
    state,
    hasPermission,
    toast,
    toggleBoardApproval,
    initiateBoardDelete,
    restoreFromVault,
    setPendingDeletionCaseId,
  } = usePortal();

  const isSuper =
    state.officer.role === "Super Admin" ||
    state.officer.roles?.includes("Super Admin") ||
    state.officer.roles?.includes("SUPER_ADMIN") ||
    hasPermission("admin:users");
  const canManageUsers = hasPermission("admin:users");
  const approvedCount = state.boardMembers.filter((b) => b.approved).length;
  const canFinalize = isSuper && approvedCount >= 3;
  const target =
    state.cases.find((c) => c.id === state.pendingDeletionCaseId) ?? state.cases[0];

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Create user form state
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [uEmail, setUEmail] = useState("");
  const [uUsername, setUUsername] = useState("");
  const [uPassword, setUPassword] = useState("");
  const [uFullName, setUFullName] = useState("");
  const [uBadge, setUBadge] = useState("");
  const [uUnit, setUUnit] = useState("");
  const [uDeptId, setUDeptId] = useState("");
  const [uRoleId, setURoleId] = useState("");

  const loadAdminData = useCallback(async () => {
    if (!canManageUsers) return;
    setLoadingUsers(true);
    try {
      const [uRes, rRes, dRes] = await Promise.allSettled([
        adminApi.listUsers(),
        adminApi.listRoles(),
        adminApi.listDepartments(),
      ]);
      if (uRes.status === "fulfilled") setUsers(unwrapList(uRes.value));
      if (rRes.status === "fulfilled") {
        setRoles(rRes.value);
        if (!uRoleId && rRes.value.length > 0) setURoleId(String(rRes.value[0].id));
      }
      if (dRes.status === "fulfilled") setDepartments(unwrapList(dRes.value));
    } finally {
      setLoadingUsers(false);
    }
  }, [canManageUsers, uRoleId]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    try {
      const created = await adminApi.createUser({
        email: uEmail.trim(),
        username: uUsername.trim() || uEmail.split("@")[0],
        password: uPassword,
        fullName: uFullName.trim() || null,
        badgeId: uBadge.trim() || null,
        unit: uUnit.trim() || null,
        departmentId: uDeptId ? Number(uDeptId) : null,
        roleIds: uRoleId ? [Number(uRoleId)] : [],
        active: true,
      });
      setUsers((prev) => [created, ...prev]);
      setUEmail("");
      setUUsername("");
      setUPassword("");
      setUFullName("");
      setUBadge("");
      setUUnit("");
      setUDeptId("");
      setShowCreateUser(false);
      toast(`User ${created.email} created.`, "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to create user.", "danger");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleUserActive = async (u: AdminUser) => {
    try {
      const updated = await adminApi.updateUser(u.id, { active: !u.active });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
      toast(`${u.email} ${updated.active ? "enabled" : "disabled"}.`, "info");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Failed to update user.", "danger");
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">
            <i className="fa-solid fa-user-shield text-rose-400 mr-2" />
            Super Admin Authority, Cloud Vault &amp; Audit History
          </h2>
          <p className="text-xs text-slate-400">
            Manage users (email, badge, unit, role, department), board sign-offs, Cloud Vault, and audit logs.
          </p>
        </div>
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full border ${
            isSuper
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-rose-500/20 text-rose-300 border-rose-500/40"
          }`}
        >
          Current Role: {state.officer.role}
        </span>
      </div>

      {/* User Management */}
      {canManageUsers && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-white">
                <i className="fa-solid fa-users-gear text-sky-400 mr-2" />
                User Accounts &amp; Assignments
              </h3>
              <p className="text-[11px] text-slate-400">
                All badge, unit, department, and role details are assigned here so login only requires email &amp; password.
              </p>
            </div>
            <button
              onClick={() => setShowCreateUser((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <i className={`fa-solid ${showCreateUser ? "fa-xmark" : "fa-user-plus"}`} />
              {showCreateUser ? "Cancel" : "Create User"}
            </button>
          </div>

          {showCreateUser && (
            <form
              onSubmit={handleCreateUser}
              className="p-4 bg-slate-950/70 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
            >
              <input
                required
                type="email"
                placeholder="Email *"
                value={uEmail}
                onChange={(e) => setUEmail(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
              <input
                required
                type="text"
                placeholder="Username *"
                value={uUsername}
                onChange={(e) => setUUsername(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
              <input
                required
                type="password"
                placeholder="Password *"
                value={uPassword}
                onChange={(e) => setUPassword(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
              <input
                type="text"
                placeholder="Full Name"
                value={uFullName}
                onChange={(e) => setUFullName(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
              <input
                type="text"
                placeholder="Badge ID (e.g. ZRP-4102)"
                value={uBadge}
                onChange={(e) => setUBadge(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white font-mono"
              />
              <input
                type="text"
                placeholder="Station / Unit"
                value={uUnit}
                onChange={(e) => setUUnit(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              />
              <select
                value={uRoleId}
                onChange={(e) => setURoleId(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <select
                value={uDeptId}
                onChange={(e) => setUDeptId(e.target.value)}
                className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-white"
              >
                <option value="">No Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold"
                >
                  {creatingUser ? "Saving…" : "Save User"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Badge / Unit</th>
                  <th className="p-3">Roles</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {loadingUsers && users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      Loading users…
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3">
                        <div className="font-bold text-white">{u.fullName || u.username}</div>
                        <div className="font-mono text-[10px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="p-3 text-slate-300">
                        <span className="font-mono text-sky-300">{u.badgeId || "—"}</span>
                        <div className="text-[10px] text-slate-400">
                          {u.unit || u.departmentName || "—"}
                        </div>
                      </td>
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
                      <td className="p-3 text-right">
                        <button
                          onClick={() => void handleToggleUserActive(u)}
                          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                        >
                          {u.active ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Board Member Sign-Off Tracker */}
      <div className="bg-slate-900 border border-rose-500/30 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm text-white">Board-Approved Deletion Request</h3>
            <p className="text-xs text-slate-400">
              Select a recorded crime and collect at least <strong>3 of 5</strong> Board Member sign-offs
              before deletion.
            </p>
          </div>
          <span
            className={`font-mono text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 ${
              approvedCount >= 3 ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {approvedCount} / {state.boardMembers.length || 5} Confirmed (Min 3 Required)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={target?.id ?? ""}
            onChange={(e) => setPendingDeletionCaseId(e.target.value)}
            className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
          >
            {state.cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} — {c.type}
              </option>
            ))}
          </select>
          <button
            disabled={!(canFinalize && target)}
            onClick={() => target && initiateBoardDelete(target.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              canFinalize && target
                ? "bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20"
                : "bg-slate-800 text-slate-500 cursor-not-allowed"
            }`}
          >
            <i className="fa-solid fa-trash-can mr-1.5" />
            Finalize Delete to Cloud Vault
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {state.boardMembers.map((b) => (
            <button
              key={b.id}
              onClick={() => toggleBoardApproval(b.id)}
              className={`p-3 rounded-xl border text-left transition ${
                b.approved
                  ? "bg-emerald-950/60 border-emerald-500/60"
                  : "bg-slate-950 border-slate-800 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <i
                  className={`fa-solid ${
                    b.approved ? "fa-circle-check text-emerald-400" : "fa-circle text-slate-600"
                  } text-sm`}
                />
                <span className={`text-[10px] font-bold ${b.approved ? "text-emerald-300" : "text-slate-500"}`}>
                  {b.approved ? "Signed" : "Pending"}
                </span>
              </div>
              <div className="text-xs font-bold text-white truncate">{b.name}</div>
              <div className="text-[10px] text-slate-400">{b.role}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Cloud Backup Vault */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-white">
              <i className="fa-solid fa-cloud-arrow-down text-sky-400 mr-2" />
              Cloud Backup Vault (Deleted Files &amp; Cases)
            </h3>
          </div>
          <span className="text-xs text-slate-400">{state.cloudVault.length} backed up</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Source Module</th>
                <th className="p-3">Deleted By / Approval</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.cloudVault.map((v) => (
                <tr key={v.id}>
                  <td className="p-3">
                    <div className="font-bold text-white">{v.title}</div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {v.originalId} • {v.type}
                    </div>
                  </td>
                  <td className="p-3 text-sky-400 font-semibold">{v.sourceModule}</td>
                  <td className="p-3 text-slate-300">
                    {v.deletedBy}
                    <div className="text-[10px] text-emerald-400">{v.approvedBy}</div>
                  </td>
                  <td className="p-3 font-mono text-slate-400">{v.deletedAt}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => restoreFromVault(v.id)}
                      className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold"
                    >
                      <i className="fa-solid fa-rotate-left mr-1" />
                      Restore
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 font-bold text-sm text-white">
          <i className="fa-solid fa-clock-rotate-left text-indigo-400 mr-2" />
          Full Audit Trail &amp; History Log
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Action</th>
                <th className="p-3">Target</th>
                <th className="p-3">Recorded By</th>
                <th className="p-3">Approved By</th>
                <th className="p-3">Deleted By</th>
                <th className="p-3">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.auditLog.map((a, i) => (
                <tr key={`${a.time}-${i}`}>
                  <td className="p-3 font-bold text-white">{a.action}</td>
                  <td className="p-3 text-sky-300">{a.target}</td>
                  <td className="p-3 text-slate-300">{a.recordedBy}</td>
                  <td className="p-3 text-emerald-400">{a.approvedBy}</td>
                  <td className="p-3 text-rose-300">{a.deletedBy}</td>
                  <td className="p-3 font-mono text-slate-400">{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
