"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/lib/PortalContext";
import { ApiError } from "@/lib/services";

export default function LoginPage() {
  const { login, loggedIn, hydrated } = usePortal();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hydrated && loggedIn) router.replace("/dashboard");
  }, [hydrated, loggedIn, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      const isSuperAdmin =
        user.roles.includes("Super Admin") ||
        user.roles.includes("SUPER_ADMIN") ||
        user.permissions.includes("admin:users");
      router.push(isSuperAdmin ? "/admin" : "/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach authentication server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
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
        <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white">Authorized Portal Sign In</h3>
            <p className="text-xs text-slate-400 mt-1">
              Sign in with your issued email and password. Your badge, unit, role, and profile photo are loaded from
              your account.
            </p>
          </div>

          <form className="space-y-4" onSubmit={submit}>
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs flex items-start gap-2">
                <i className="fa-solid fa-triangle-exclamation mt-0.5 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@shieldops.gov"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-500 px-3 py-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2 text-sm"
            >
              {submitting ? (
                <>
                  <i className="fa-solid fa-circle-notch fa-spin" /> Signing In…
                </>
              ) : (
                <>
                  <i className="fa-solid fa-right-to-bracket" /> Sign In &amp; Enter Portal
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">Protected by ShieldOps RBAC</span>
            <span className="text-[10px] text-slate-600">Bulawayo Command HQ • v3.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
