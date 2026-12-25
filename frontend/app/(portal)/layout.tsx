"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { usePortal } from "@/lib/PortalContext";
import { PortalShell } from "@/components/PortalShell";

function Guard({ children }: { children: ReactNode }) {
  const { loggedIn, hydrated } = usePortal();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !loggedIn) router.replace("/login");
  }, [hydrated, loggedIn, router]);

  if (!hydrated || !loggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400 text-sm">
          <i className="fa-solid fa-shield-halved text-sky-400 animate-pulse" />
          Authenticating portal session…
        </div>
      </div>
    );
  }

  return <PortalShell>{children}</PortalShell>;
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <Guard>{children}</Guard>;
}
