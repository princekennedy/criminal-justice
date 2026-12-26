"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortal } from "@/lib/PortalContext";

interface NavChild {
  view: string;
  label: string;
  icon: string;
  permission?: string;
}

interface NavItem {
  view: string;
  label: string;
  icon: string;
  badge?: "dormant" | "vault";
  justifyBetween?: boolean;
  permission?: string;
  children?: NavChild[];
}

const NAV_SECTIONS: { label: string; items: NavItem[] }[] = [
  {
    label: "Operations",
    items: [
      { view: "dashboard", label: "Dashboard & Rotation", icon: "fa-gauge-high" },
      { view: "intake", label: "New Case Intake", icon: "fa-file-circle-plus" },
      { view: "suspects", label: "Accused & Biometrics", icon: "fa-fingerprint" },
      { view: "victims", label: "Victims & Witnesses", icon: "fa-users" },
      { view: "evidence", label: "Evidence & Belongings", icon: "fa-box-archive" },
    ],
  },
  {
    label: "Specialized Registries",
    items: [
      { view: "traffic", label: "Traffic & Accidents", icon: "fa-car-burst" },
      { view: "civil", label: "Civil Cases & Registry", icon: "fa-scale-balanced" },
      { view: "dormant", label: "Dormant & Unresolved", icon: "fa-flag", badge: "dormant", justifyBetween: true },
      { view: "gps", label: "Field GPS Tracker", icon: "fa-location-crosshairs" },
    ],
  },
  {
    label: "Governance & Audit",
    items: [
      {
        view: "admin",
        label: "Super Admin & Vault",
        icon: "fa-user-shield",
        badge: "vault",
        justifyBetween: true,
        permission: "board:manage",
      },
      {
        view: "user-management",
        label: "User Management",
        icon: "fa-users-gear",
        permission: "admin:users",
        children: [
          { view: "user-management/users", label: "Users", icon: "fa-user-group" },
          { view: "user-management/roles", label: "Roles & Permissions", icon: "fa-user-tag" },
          { view: "user-management/departments", label: "Departments", icon: "fa-building" },
        ],
      },
    ],
  },
  {
    label: "Configuration",
    items: [{ view: "settings", label: "Settings", icon: "fa-gear" }],
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function Sidebar({ open, onClose, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const { state, hasPermission } = usePortal();
  const [userMenuOpen, setUserMenuOpen] = useState(pathname.startsWith("/user-management"));
  const dormantCount = state.dormantCases.length;
  const vaultCount = state.cloudVault.length;

  const visibleItems = (items: NavItem[]) =>
    items.filter((item) => !item.permission || hasPermission(item.permission));

  const renderBadge = (badge?: NavItem["badge"]) => {
    if (badge === "dormant") {
      return (
        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
          {dormantCount}
        </span>
      );
    }
    if (badge === "vault") {
      return (
        <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
          {vaultCount}
        </span>
      );
    }
    return null;
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-950/70 z-40 lg:hidden ${open ? "" : "hidden"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transform transition-transform duration-200 shrink-0 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow">
              <i className="fa-solid fa-shield-halved" />
            </div>
            <div>
              <div className="font-bold text-white text-sm leading-none">
                ShieldOps <span className="text-sky-400">RMS</span>
              </div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider mt-1">Tactical Portal v3</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1">
            <i className="fa-solid fa-xmark text-lg" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
          {NAV_SECTIONS.map((section) => {
            const items = visibleItems(section.items);
            if (items.length === 0) return null;
            return (
              <div key={section.label}>
                <div className="px-3 pt-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {section.label}
                </div>
                {items.map((item) => {
                  const active = pathname === `/${item.view}`;
                  if (item.children) {
                    const parentActive = pathname.startsWith(`/${item.view}`);
                    const expanded = userMenuOpen || parentActive;
                    return (
                      <div key={item.view}>
                        <button
                          type="button"
                          onClick={() => setUserMenuOpen(!expanded)}
                          className={`nav-btn w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition ${
                            parentActive
                              ? "bg-slate-800 text-white"
                              : "text-slate-300 hover:bg-slate-800 hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <i className={`fa-solid ${item.icon} w-4 text-center`} />
                            {item.label}
                          </span>
                          <i
                            className={`fa-solid fa-chevron-down text-[10px] transition-transform ${
                              expanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {expanded && (
                          <div className="ml-4 mt-1 pl-3 border-l border-slate-700 space-y-1">
                            {item.children
                              .filter((c) => !c.permission || hasPermission(c.permission))
                              .map((child) => {
                                const childActive = pathname === `/${child.view}`;
                                return (
                                  <Link
                                    key={child.view}
                                    href={`/${child.view}`}
                                    onClick={onClose}
                                    className={`nav-btn flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition ${
                                      childActive
                                        ? "bg-blue-600 text-white shadow"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }`}
                                  >
                                    <i className={`fa-solid ${child.icon} w-3.5 text-center`} />
                                    {child.label}
                                  </Link>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    );
                  }
                  const cls = `nav-btn w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    item.justifyBetween ? "justify-between" : ""
                  } ${active ? "bg-blue-600 text-white shadow" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`;
                  const badge = renderBadge(item.badge);
                  return (
                    <Link key={item.view} href={`/${item.view}`} onClick={onClose} className={cls}>
                      {item.justifyBetween ? (
                        <>
                          <span className="flex items-center gap-3">
                            <i className={`fa-solid ${item.icon} w-4 text-center`} /> {item.label}
                          </span>
                          {badge}
                        </>
                      ) : (
                        <>
                          <i className={`fa-solid ${item.icon} w-4 text-center`} /> {item.label}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/80 text-slate-200 hover:text-white text-xs font-semibold transition"
          >
            <i className="fa-solid fa-right-from-bracket" /> Switch Officer / Logout
          </button>
        </div>
      </aside>
    </>
  );
}
