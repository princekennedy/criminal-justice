"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/lib/PortalContext";
import { Avatar } from "@/components/Avatar";

const UNITS = [
  "Central HQ Unit 01",
  "Northside Precinct",
  "Highway Patrol Division",
  "Civil & Family Registry",
];

const ROLES = [
  { value: "Super Admin", label: "Super Admin (Board Authority)" },
  { value: "Officer", label: "Officer" },
  { value: "Investigator", label: "Investigator" },
];

export default function LoginPage() {
  const { login, loggedIn, hydrated, resetDemo } = usePortal();
  const router = useRouter();

  const [name, setName] = useState("Cmdr. Tendai Moyo");
  const [badge, setBadge] = useState("HQ-0091");
  const [unit, setUnit] = useState(UNITS[0]);
  const [role, setRole] = useState("Super Admin");
  const [password, setPassword] = useState("••••••••••");
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && loggedIn) router.replace("/dashboard");
  }, [hydrated, loggedIn, router]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => {
      const result = (ev.target as FileReader | null)?.result;
      if (typeof result === "string") setPhoto(result);
    };
    r.readAsDataURL(f);
  };

  const submit = (overrideRole?: string) => {
    const effectiveRole = overrideRole ?? role;
    login({ name: name.trim() || "Cmdr. Tendai Moyo", badge: badge.trim() || "HQ-0091", unit, role: effectiveRole, photo });
    router.push(effectiveRole === "Super Admin" ? "/admin" : "/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-15"
        style={{ backgroundImage: "radial-gradient(#38bdf8 1px, transparent 1px)", backgroundSize: "30px 30px" }}
      />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        {/* Left Branding Column */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 p-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
          <div>
            <div className="flex items-center gap-3 mb-7">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/40">
                <i className="fa-solid fa-shield-halved text-xl text-white" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  ShieldOps <span className="text-sky-400">RMS</span>
                </h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">National Operations Portal</p>
              </div>
            </div>
            <h2 className="text-xl font-bold text-white leading-snug mb-3">
              Police, Civil Registry &amp; Traffic Command
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Unified records management for criminal cases, real-time biometrics, vehicle &amp; traffic accidents,
              civil &amp; family registries, dormant case recovery, and board-approved deletions with Cloud Vault
              backup.
            </p>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-fingerprint text-sky-400 w-4" /> Fingerprint, Face, Voice &amp; DNA Suite
              </div>
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-car-burst text-amber-400 w-4" /> Traffic Registry &amp; Hospital Records
              </div>
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-scale-balanced text-emerald-400 w-4" /> Civil, Wedding &amp; Divorce Registry
              </div>
              <div className="flex items-center gap-2.5">
                <i className="fa-solid fa-user-shield text-rose-400 w-4" /> 3–5 Board Approval &amp; Cloud Vault
              </div>
            </div>
          </div>
          <div className="pt-6 mt-6 border-t border-slate-800/80 text-[11px] text-slate-400 flex justify-between">
            <span>Bulawayo Command HQ</span>
            <span className="text-emerald-400 font-mono">
              <i className="fa-solid fa-circle text-[7px] mr-1" />
              ONLINE
            </span>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-3 p-6 sm:p-8">
          <div className="mb-5">
            <h3 className="text-xl font-bold text-white">Authorized Portal Sign In</h3>
            <p className="text-xs text-slate-400 mt-1">
              Select your station unit, role authority, and upload your badge photo.
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {/* Photo Upload */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700">
              <div className="relative shrink-0">
                <Avatar
                  name={name || "ID"}
                  photo={photo}
                  className="w-14 h-14 border-2 border-sky-500 !rounded-full text-sm"
                />
                <label
                  htmlFor="login-photo-input"
                  className="absolute -bottom-1 -right-1 w-6 h-6 bg-sky-600 hover:bg-sky-500 text-white rounded-full flex items-center justify-center cursor-pointer shadow transition"
                >
                  <i className="fa-solid fa-camera text-[10px]" />
                </label>
                <input
                  id="login-photo-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhoto}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white">Officer Profile Photo</p>
                <p className="text-[11px] text-slate-400">Upload JPG/PNG badge photo (optional for demo)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Station Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Authority Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Badge ID
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2 text-sm"
            >
              <i className="fa-solid fa-right-to-bracket" /> Clock In &amp; Enter Portal
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => submit("Officer")}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
              >
                <i className="fa-solid fa-bolt text-sky-400" /> Quick Demo Login
              </button>
              <button
                type="button"
                onClick={() => submit("Super Admin")}
                className="bg-rose-950/60 hover:bg-rose-900/70 border border-rose-700/60 text-rose-200 font-semibold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
              >
                <i className="fa-solid fa-user-shield text-rose-400" /> Login as Super Admin
              </button>
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => {
                resetDemo();
              }}
              className="text-[11px] text-slate-500 hover:text-slate-300 transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-rotate-left" /> Reset demo data
            </button>
            <span className="text-[10px] text-slate-600">Bulawayo Command HQ • v3.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
