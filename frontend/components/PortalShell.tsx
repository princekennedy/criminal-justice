"use client";

import { useState, type ReactNode } from "react";
import { usePortal } from "@/lib/PortalContext";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { ToastContainer } from "./ToastContainer";
import { ModalHost } from "./ModalHost";

export function PortalShell({ children }: { children: ReactNode }) {
  const { logout } = usePortal();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={logout} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto space-y-6 fade-in">{children}</main>
      </div>
      <ToastContainer />
      <ModalHost />
    </div>
  );
}
